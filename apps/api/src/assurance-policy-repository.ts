import type pg from 'pg';
import { randomUUID } from 'node:crypto';
import { resolveSameVerifierReusePolicy, type ProjectAssurancePolicyInput } from './assurance-policy.js';

export class AssurancePolicyError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'INVALID' | 'CONFLICT') {
    super(code);
    this.name = 'AssurancePolicyError';
  }
}

export interface CreateProjectAssuranceProfileInput extends ProjectAssurancePolicyInput {
  readonly tenantId: string;
  readonly projectId: string;
  readonly actorUserId: string;
  readonly assuranceFrameworks: readonly string[];
  readonly projectCategory: string;
  readonly configuredRuleVersion?: string;
  readonly jurisdictionBasisRef: string;
  readonly activityBasisRef: string;
  readonly effectiveFrom?: string;
  readonly effectiveUntil?: string;
}

export interface RecordVerifierEngagementInput {
  readonly tenantId: string;
  readonly projectId: string;
  readonly actorUserId: string;
  readonly activityRef: string;
  readonly engagementType: 'validation' | 'verification';
  readonly verifierBodyRef: string;
  readonly providerTenantRef?: string;
  readonly providerAssignmentRef?: string;
  readonly teamRoles: readonly Record<string, unknown>[];
  readonly registrationAccreditation: Record<string, unknown>;
  readonly competenceScope: readonly unknown[];
  readonly conflictDeclaration: Record<string, unknown>;
  readonly independentReview: Record<string, unknown>;
}

export class PostgresAssurancePolicyRepository {
  constructor(private readonly pool: pg.Pool) {}

  async createProfile(input: CreateProjectAssuranceProfileInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`assurance-profile:${input.tenantId}:${input.projectId}`]);
      const project = await client.query(
        'SELECT id FROM symphony.projects WHERE id=$1::uuid AND tenant_id=$2::uuid',
        [input.projectId, input.tenantId],
      );
      if (!project.rowCount) throw new AssurancePolicyError('NOT_FOUND');
      const latest = await client.query<{ profile_version: number }>(
        `SELECT profile_version FROM symphony.project_assurance_profiles
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid
          ORDER BY profile_version DESC LIMIT 1`, [input.tenantId, input.projectId],
      );
      const version = (latest.rows[0]?.profile_version ?? 0) + 1;
      const id = randomUUID();
      const inserted = await client.query<{ effective_from: Date; recorded_at: Date }>(
        `INSERT INTO symphony.project_assurance_profiles
          (id,tenant_id,project_id,profile_version,jurisdiction,jurisdiction_basis_ref,activity_type,activity_basis_ref,
           project_category,instrument_type,assurance_frameworks,same_verifier_reuse_mode,configured_rule_ref,configured_rule_version,
           effective_from,effective_until,configured_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,
                COALESCE($15::timestamptz,clock_timestamp()),$16::timestamptz,$17::uuid)
         RETURNING effective_from,recorded_at`,
        [id,input.tenantId,input.projectId,version,input.jurisdiction.toUpperCase(),input.jurisdictionBasisRef,
          input.activityType,input.activityBasisRef,input.projectCategory,input.instrumentType,JSON.stringify(input.assuranceFrameworks),
          input.sameVerifierReuseMode,input.configuredRuleRef ?? null,input.configuredRuleVersion ?? null,
          input.effectiveFrom ?? null,input.effectiveUntil ?? null,input.actorUserId],
      );
      await client.query('COMMIT');
      return { id, projectId: input.projectId, version, jurisdiction: input.jurisdiction.toUpperCase(),
        jurisdictionBasisRef: input.jurisdictionBasisRef, activityType: input.activityType,
        activityBasisRef: input.activityBasisRef, projectCategory: input.projectCategory, instrumentType: input.instrumentType,
        assuranceFrameworks: input.assuranceFrameworks, sameVerifierReuseMode: input.sameVerifierReuseMode,
        configuredRuleRef: input.configuredRuleRef ?? null, configuredRuleVersion: input.configuredRuleVersion ?? null,
        effectiveFrom: inserted.rows[0]!.effective_from.toISOString(),
        effectiveUntil: input.effectiveUntil ?? null,
        effectiveSameVerifierReuse: resolveSameVerifierReusePolicy(input),
        recordedAt: inserted.rows[0]!.recorded_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof AssurancePolicyError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23503' || code === '23514' || code === '22P02') throw new AssurancePolicyError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async readLatestProfile(input: { tenantId: string; projectId: string }): Promise<Record<string, unknown> | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const project = await client.query('SELECT id FROM symphony.projects WHERE id=$1::uuid AND tenant_id=$2::uuid',
        [input.projectId,input.tenantId]);
      if (!project.rowCount) throw new AssurancePolicyError('NOT_FOUND');
      const profile = await client.query<{
        id: string; profile_version: number; jurisdiction: string; jurisdiction_basis_ref: string;
        activity_type: string; activity_basis_ref: string; project_category: string; instrument_type: string;
        assurance_frameworks: string[]; same_verifier_reuse_mode: 'record_only' | 'warn' | 'block';
        configured_rule_ref: string | null; configured_rule_version: string | null;
        effective_from: Date; effective_until: Date | null; recorded_at: Date;
      }>(
        `SELECT id,profile_version,jurisdiction,jurisdiction_basis_ref,activity_type,activity_basis_ref,project_category,instrument_type,assurance_frameworks,
                same_verifier_reuse_mode,configured_rule_ref,configured_rule_version,effective_from,effective_until,recorded_at
           FROM symphony.project_assurance_profiles
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid
            AND effective_from<=clock_timestamp() AND (effective_until IS NULL OR effective_until>clock_timestamp())
            AND profile_version=(SELECT MAX(current_version.profile_version)
              FROM symphony.project_assurance_profiles current_version
              WHERE current_version.tenant_id=$1::uuid AND current_version.project_id=$2::uuid)
          ORDER BY effective_from DESC,profile_version DESC LIMIT 1`, [input.tenantId,input.projectId],
      );
      await client.query('COMMIT');
      const row = profile.rows[0];
      if (!row) return null;
      const policy = { jurisdiction: row.jurisdiction, activityType: row.activity_type,
        instrumentType: row.instrument_type, sameVerifierReuseMode: row.same_verifier_reuse_mode,
        ...(row.configured_rule_ref ? { configuredRuleRef: row.configured_rule_ref } : {}) };
      return { id: row.id, projectId: input.projectId, version: row.profile_version,
        jurisdiction: row.jurisdiction, jurisdictionBasisRef: row.jurisdiction_basis_ref,
        activityType: row.activity_type, activityBasisRef: row.activity_basis_ref, projectCategory: row.project_category,
        instrumentType: row.instrument_type,
        assuranceFrameworks: row.assurance_frameworks, sameVerifierReuseMode: row.same_verifier_reuse_mode,
        configuredRuleRef: row.configured_rule_ref, configuredRuleVersion: row.configured_rule_version,
        effectiveFrom: row.effective_from.toISOString(),
        effectiveUntil: row.effective_until?.toISOString() ?? null,
        effectiveSameVerifierReuse: resolveSameVerifierReusePolicy(policy),
        recordedAt: row.recorded_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async readEngagementHistory(input: { tenantId: string; projectId: string }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const project = await client.query('SELECT id FROM symphony.projects WHERE id=$1::uuid AND tenant_id=$2::uuid',
        [input.projectId,input.tenantId]);
      if (!project.rowCount) throw new AssurancePolicyError('NOT_FOUND');
      const engagements = await client.query(
        `SELECT id,assurance_profile_version,activity_ref,engagement_type,verifier_body_ref,
                provider_tenant_ref,provider_assignment_ref,team_roles,registration_accreditation,
                competence_scope,conflict_declaration,independent_review,recorded_by_user_id,recorded_at
           FROM symphony.project_verifier_engagements
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid ORDER BY recorded_at,id`,
        [input.tenantId,input.projectId],
      );
      const evaluations = await client.query(
        `SELECT id,assurance_profile_version,activity_ref,proposed_engagement_type,verifier_body_ref,
                decision,rule_ref,mandatory,rationale,evaluated_by_user_id,evaluated_at
           FROM symphony.assurance_policy_evaluations
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid ORDER BY evaluated_at,id`,
        [input.tenantId,input.projectId],
      );
      await client.query('COMMIT');
      return { projectId: input.projectId, engagements: engagements.rows, policyEvaluations: evaluations.rows };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof AssurancePolicyError) throw error;
      throw error;
    } finally { client.release(); }
  }

  async recordEngagement(input: RecordVerifierEngagementInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`assurance-profile:${input.tenantId}:${input.projectId}`]);
      const project = await client.query('SELECT id FROM symphony.projects WHERE id=$1::uuid AND tenant_id=$2::uuid',
        [input.projectId,input.tenantId]);
      if (!project.rowCount) throw new AssurancePolicyError('NOT_FOUND');
      const current = await client.query<{
        id: string; profile_version: number; jurisdiction: string; activity_type: string; instrument_type: string;
        same_verifier_reuse_mode: 'record_only' | 'warn' | 'block'; configured_rule_ref: string | null;
      }>(
        `SELECT id,profile_version,jurisdiction,activity_type,instrument_type,same_verifier_reuse_mode,configured_rule_ref
           FROM symphony.project_assurance_profiles WHERE tenant_id=$1::uuid AND project_id=$2::uuid
            AND effective_from<=clock_timestamp() AND (effective_until IS NULL OR effective_until>clock_timestamp())
            AND profile_version=(SELECT MAX(current_version.profile_version)
              FROM symphony.project_assurance_profiles current_version
              WHERE current_version.tenant_id=$1::uuid AND current_version.project_id=$2::uuid)
          ORDER BY effective_from DESC,profile_version DESC LIMIT 1`, [input.tenantId,input.projectId],
      );
      const profile = current.rows[0];
      const policy = resolveSameVerifierReusePolicy(profile ? {
        jurisdiction: profile.jurisdiction, activityType: profile.activity_type,
        instrumentType: profile.instrument_type, sameVerifierReuseMode: profile.same_verifier_reuse_mode,
        ...(profile.configured_rule_ref ? { configuredRuleRef: profile.configured_rule_ref } : {}),
      } : undefined);
      const priorValidation = input.engagementType === 'verification'
        ? await client.query(
          `SELECT id FROM symphony.project_verifier_engagements
            WHERE tenant_id=$1::uuid AND project_id=$2::uuid AND activity_ref=$3
              AND engagement_type='validation'
              AND (verifier_body_ref=$4 OR EXISTS (
                SELECT 1 FROM jsonb_array_elements(team_roles) prior_member
                JOIN jsonb_array_elements($5::jsonb) proposed_member
                  ON prior_member->>'personRef'=proposed_member->>'personRef'
                WHERE NULLIF(prior_member->>'personRef','') IS NOT NULL
              )) LIMIT 1`,
          [input.tenantId,input.projectId,input.activityRef,input.verifierBodyRef,JSON.stringify(input.teamRoles)],
        )
        : { rowCount: 0, rows: [] };
      const isReuse = (priorValidation.rowCount ?? 0) > 0;
      const decision = isReuse ? policy.mode : 'record_only';
      const rationale = isReuse
        ? `${policy.rationale} A prior validation engagement by this verifier for this activity was found.`
        : 'No prior validation by this verifier for this activity was found; engagement history is recorded.';
      const evaluationId = randomUUID();
      await client.query(
        `INSERT INTO symphony.assurance_policy_evaluations
          (id,tenant_id,project_id,assurance_profile_id,assurance_profile_version,activity_ref,
           proposed_engagement_type,verifier_body_ref,decision,rule_ref,mandatory,rationale,evaluated_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7,$8,$9,$10,$11,$12,$13::uuid)`,
        [evaluationId,input.tenantId,input.projectId,profile?.id ?? null,profile?.profile_version ?? null,input.activityRef,
          input.engagementType,input.verifierBodyRef,decision,policy.ruleRef,policy.mandatory,rationale,input.actorUserId],
      );
      if (decision === 'block') {
        await client.query('COMMIT');
        return { accepted: false, decision, mandatory: policy.mandatory, ruleRef: policy.ruleRef,
          rationale, evaluationId, profileVersion: profile?.profile_version ?? null };
      }
      const engagementId = randomUUID();
      const inserted = await client.query<{ recorded_at: Date }>(
        `INSERT INTO symphony.project_verifier_engagements
          (id,tenant_id,project_id,assurance_profile_id,assurance_profile_version,activity_ref,engagement_type,
           verifier_body_ref,provider_tenant_ref,provider_assignment_ref,team_roles,registration_accreditation,
           competence_scope,conflict_declaration,independent_review,recorded_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13::jsonb,$14::jsonb,$15::jsonb,$16::uuid)
         RETURNING recorded_at`,
        [engagementId,input.tenantId,input.projectId,profile?.id ?? null,profile?.profile_version ?? null,input.activityRef,
          input.engagementType,input.verifierBodyRef,input.providerTenantRef ?? null,input.providerAssignmentRef ?? null,
          JSON.stringify(input.teamRoles),JSON.stringify(input.registrationAccreditation),JSON.stringify(input.competenceScope),
          JSON.stringify(input.conflictDeclaration),JSON.stringify(input.independentReview),input.actorUserId],
      );
      await client.query('COMMIT');
      return { accepted: true, decision, mandatory: policy.mandatory, ruleRef: policy.ruleRef, rationale,
        evaluationId, engagementId, profileVersion: profile?.profile_version ?? null,
        recordedAt: inserted.rows[0]!.recorded_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof AssurancePolicyError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23503' || code === '23514' || code === '22P02') throw new AssurancePolicyError('INVALID');
      throw error;
    } finally { client.release(); }
  }
}
