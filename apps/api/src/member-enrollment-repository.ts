import { createHash, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

export interface MemberEnrollmentInput {
  readonly tenantId: string;
  readonly organizationId: string;
  readonly actorUserId: string;
  readonly idempotencyKey: string;
  readonly evidenceRef: string;
}

export interface MemberEnrollmentResult {
  readonly personId: string;
  readonly membershipId: string;
  readonly memberProfileId: string;
  readonly memberProfile: { readonly registrationStatus: 'unregistered'; readonly legalEnterpriseId: null; readonly formalisationRequired: false };
  readonly sideEffects: { readonly projectIds: readonly string[]; readonly siteIds: readonly string[]; readonly areaIds: readonly string[]; readonly assignmentIds: readonly string[] };
  readonly onboarding: { readonly requiredCompanyDocuments: readonly string[] };
}

export class MemberEnrollmentRepositoryError extends Error {
  constructor(readonly code: 'ACTOR_UNAUTHORIZED' | 'IDEMPOTENCY_CONFLICT' | 'INVALID_ENROLLMENT') {
    super(code);
    this.name = 'MemberEnrollmentRepositoryError';
  }
}

/** Tenant-scoped, atomic identity and membership enrollment through the bounded database command. */
export class PostgresMemberEnrollmentRepository {
  constructor(private readonly pool: Pool) {}

  async enroll(input: MemberEnrollmentInput): Promise<MemberEnrollmentResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const request = {
        tenantId: input.tenantId,
        organizationId: input.organizationId,
        actorUserId: input.actorUserId,
        evidenceRef: input.evidenceRef,
      };
      const digest = createHash('sha256').update(JSON.stringify(request)).digest();
      const result = await client.query<{ enroll_cooperative_member: MemberEnrollmentResult }>(
        `SELECT symphony.enroll_cooperative_member(
           $1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::uuid,$7,$8::bytea,$9
         ) AS enroll_cooperative_member`,
        [input.tenantId, input.organizationId, input.actorUserId, randomUUID(), randomUUID(), randomUUID(), input.idempotencyKey, digest, input.evidenceRef],
      );
      await client.query('COMMIT');
      return result.rows[0]!.enroll_cooperative_member;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof MemberEnrollmentRepositoryError) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (code === '42501') throw new MemberEnrollmentRepositoryError('ACTOR_UNAUTHORIZED');
      if (code === '22023') throw new MemberEnrollmentRepositoryError('IDEMPOTENCY_CONFLICT');
      throw error;
    } finally {
      client.release();
    }
  }
}
