import { randomUUID } from 'node:crypto';
import { sql, type Kysely } from 'kysely';
import type { KeyProvider } from '@symphony/domain/privacy/key-provider';
import type { SymphonyDatabase } from '@symphony/db';
import { acquireAuthorityScopeLocks, type Phase1AuthorityAction } from '@symphony/db';

export interface ReconciliationReadSession { readonly tenantId: string; readonly userId: string }
export type ReconciliationReadResult =
  | { readonly ok: true; readonly data: Readonly<Record<string, unknown>> }
  | { readonly ok: false };

/** Tenant-scoped, current-authority read path. Successful reads are audited in the same transaction. */
export class PostgresReconciliationAccess {
  constructor(private readonly db: Kysely<SymphonyDatabase>, private readonly keys: Pick<KeyProvider, 'decrypt'>) {}

  async read(reconciliationId: string, session: ReconciliationReadSession): Promise<ReconciliationReadResult> {
    try {
      return await this.db.transaction().execute(async (trx) => {
        await sql`SELECT set_config('app.tenant_id', ${session.tenantId}, true), set_config('app.actor_user_id', ${session.userId}, true)`.execute(trx);
        const row = await trx.selectFrom('symphony.reconciliation_inbox').selectAll()
          .where('reconciliation_id', '=', reconciliationId).where('tenant_id', '=', session.tenantId)
          .where('expires_at', '>', sql<Date>`clock_timestamp()`).where('tombstoned_at', 'is', null)
          .forShare().executeTakeFirst();
        if (!row?.payload_ciphertext || !row.encryption_key_ref) return { ok: false };
        const clear = await this.keys.decrypt(Buffer.from(row.payload_ciphertext), row.encryption_key_ref);
        const decoded: unknown = JSON.parse(Buffer.from(clear).toString('utf8'));
        if (!isRecord(decoded) || typeof decoded['original_actor_id'] !== 'string'
          || typeof decoded['target_organization_id'] !== 'string' || typeof decoded['command_type'] !== 'string') return { ok: false };
        const originalActorId = decoded['original_actor_id'];
        const organizationId = decoded['target_organization_id'];
        const commandType = decoded['command_type'];
        const changes = isRecord(decoded['changes']) ? decoded['changes'] : {};
        const capacityType = typeof changes['capacityType'] === 'string' ? changes['capacityType'] : null;
        const assisted = isRecord(changes['assistedEnrolment']) ? changes['assistedEnrolment'] : undefined;
        const assistedSessionId = typeof assisted?.['sessionId'] === 'string' ? assisted['sessionId'] : null;
        const representativeDecision = typeof assisted?.['representativeDecision'] === 'string'
          ? assisted['representativeDecision'] : null;
        const action = actionFor(commandType, changes);
        if (!action) return { ok: false };
        await acquireAuthorityScopeLocks(trx, {
          tenantId: session.tenantId, actorUserId: session.userId, organizationIds: [organizationId],
          affectedActorUserIds: [originalActorId], actionId: action, mode: 'protected_read',
          commandTargetAggregateId: reconciliationId,
        });
        const permission = await sql<{ allowed: boolean; access_basis: string | null }>`
          WITH active_actor AS (
            SELECT 1 FROM symphony.users user_row
             WHERE user_row.id=${session.userId}::uuid AND user_row.tenant_id=${session.tenantId}::uuid
               AND user_row.status='active'
          ), actor_membership AS (
            SELECT 1 FROM symphony.user_person_links link
              JOIN symphony.organization_memberships member ON member.person_id=link.person_id
              JOIN symphony.users user_row ON user_row.id=link.user_id AND user_row.tenant_id=link.tenant_id
             WHERE link.tenant_id=${session.tenantId}::uuid AND link.user_id=${session.userId}::uuid
               AND link.linked_at <= transaction_timestamp() AND (link.unlinked_at IS NULL OR link.unlinked_at > transaction_timestamp())
               AND member.tenant_id=${session.tenantId}::uuid AND member.organization_id=${organizationId}::uuid
               AND member.status='active' AND member.joined_at <= transaction_timestamp()
               AND (member.ended_at IS NULL OR member.ended_at > transaction_timestamp())
               AND user_row.status='active'
          ), officer AS (
            SELECT 1 FROM symphony.user_person_links link
              JOIN symphony.organization_memberships member ON member.person_id=link.person_id
              JOIN symphony.appointments appointment ON appointment.person_id=link.person_id
                AND appointment.organization_id=member.organization_id
              JOIN symphony.position_catalog position ON position.id=appointment.position_id
             WHERE link.tenant_id=${session.tenantId}::uuid AND link.user_id=${session.userId}::uuid
               AND link.linked_at <= transaction_timestamp() AND (link.unlinked_at IS NULL OR link.unlinked_at > transaction_timestamp())
               AND member.tenant_id=${session.tenantId}::uuid AND member.organization_id=${organizationId}::uuid
               AND member.status='active' AND member.joined_at <= transaction_timestamp()
               AND (member.ended_at IS NULL OR member.ended_at > transaction_timestamp())
               AND position.code IN ('chairperson','vice_chairperson')
               AND appointment.started_at <= transaction_timestamp() AND (appointment.ended_at IS NULL OR appointment.ended_at > transaction_timestamp())
               AND EXISTS (SELECT 1 FROM active_actor)
            UNION ALL
            SELECT 1 FROM symphony.user_person_links link
              JOIN symphony.organization_memberships member ON member.person_id=link.person_id
              JOIN symphony.acting_officer_appointments acting ON acting.person_id=link.person_id
                AND acting.organization_id=member.organization_id AND acting.tenant_id=member.tenant_id
              JOIN symphony.evidence_versions version ON version.id=acting.supporting_evidence_version_id
              JOIN symphony.evidence_items item ON item.id=version.evidence_item_id AND item.organization_id=acting.organization_id
             WHERE link.tenant_id=${session.tenantId}::uuid AND link.user_id=${session.userId}::uuid
               AND member.tenant_id=${session.tenantId}::uuid AND member.organization_id=${organizationId}::uuid
               AND member.status='active' AND member.joined_at <= transaction_timestamp()
               AND (member.ended_at IS NULL OR member.ended_at > transaction_timestamp())
               AND acting.position_code IN ('chairperson','vice_chairperson')
               AND acting.effective_from <= transaction_timestamp() AND acting.effective_to > transaction_timestamp()
               AND EXISTS (SELECT 1 FROM active_actor)
               AND NOT EXISTS (SELECT 1 FROM symphony.acting_officer_appointments successor
                 WHERE successor.supersedes_appointment_id=acting.id AND successor.tenant_id=acting.tenant_id
                   AND successor.effective_from <= transaction_timestamp())
               AND NOT EXISTS (SELECT 1 FROM symphony.acting_officer_appointment_endings ending
                 WHERE ending.appointment_id=acting.id AND ending.tenant_id=acting.tenant_id
                   AND ending.ended_at <= transaction_timestamp())
          ), takeover AS (
            SELECT 1 FROM symphony.reconciliation_takeover_assignments assignment
             WHERE assignment.tenant_id=${session.tenantId}::uuid AND assignment.organization_id=${organizationId}::uuid
               AND assignment.user_id=${session.userId}::uuid AND assignment.active_from <= transaction_timestamp()
               AND assignment.active_to > transaction_timestamp() AND assignment.revoked_at IS NULL
          ), manager AS (
            SELECT 1 FROM symphony.user_role_assignments assignment
              JOIN symphony.platform_roles role ON role.id=assignment.platform_role_id
              JOIN symphony.programme_manager_scopes scope ON scope.programme_manager_user_id=assignment.user_id
             WHERE assignment.tenant_id=${session.tenantId}::uuid AND assignment.user_id=${session.userId}::uuid
               AND role.code='programme_manager' AND assignment.granted_at <= transaction_timestamp()
               AND (assignment.revoked_at IS NULL OR assignment.revoked_at > transaction_timestamp())
               AND scope.tenant_id=${session.tenantId}::uuid AND scope.target_organization_id=${organizationId}::uuid
               AND scope.scope_kind='ta_delegation' AND scope.granted_at <= transaction_timestamp()
               AND (scope.expires_at IS NULL OR scope.expires_at > transaction_timestamp())
               AND (scope.revoked_at IS NULL OR scope.revoked_at > transaction_timestamp())
               AND EXISTS (SELECT 1 FROM active_actor)
          ), assisted_enroller AS (
            SELECT 1 FROM symphony.user_role_assignments assignment
              JOIN symphony.platform_roles role ON role.id=assignment.platform_role_id
              JOIN symphony.enrolment_sessions session_row ON session_row.id=${assistedSessionId}::uuid
             WHERE assignment.tenant_id=${session.tenantId}::uuid AND assignment.user_id=${session.userId}::uuid
               AND role.code='platform_enroller' AND assignment.granted_at <= transaction_timestamp()
               AND (assignment.revoked_at IS NULL OR assignment.revoked_at > transaction_timestamp())
               AND session_row.tenant_id=${session.tenantId}::uuid AND session_row.organization_id=${organizationId}::uuid
               AND session_row.enroller_user_id=${session.userId}::uuid AND session_row.representative_person_id IS NOT NULL
               AND session_row.representative_present AND session_row.representative_nrc_sighted
               AND session_row.representative_consented_to_act
               AND session_row.attestation_recorded_by_user_id=${session.userId}::uuid
               AND session_row.attestation_recorded_at IS NOT NULL
               AND session_row.started_at <= transaction_timestamp() AND session_row.closed_at IS NULL
               AND ${representativeDecision}::text='approve_internal_verifier'
               AND ${capacityType}::text='internal_verifier'
               AND EXISTS (SELECT 1 FROM active_actor)
          )
          SELECT CASE WHEN ${session.userId}::uuid=${originalActorId}::uuid
                      THEN CASE WHEN ${commandType}='DelegateTaScope' THEN EXISTS(SELECT 1 FROM manager)
                                WHEN ${commandType}='GrantCapacity' AND ${capacityType}::text='internal_verifier'
                                  AND ${assistedSessionId}::uuid IS NOT NULL
                                  THEN EXISTS(SELECT 1 FROM officer) OR EXISTS(SELECT 1 FROM assisted_enroller)
                                ELSE EXISTS(SELECT 1 FROM officer) END
                      ELSE EXISTS(SELECT 1 FROM actor_membership) AND EXISTS(SELECT 1 FROM takeover)
                  END AS allowed,
                 CASE WHEN ${session.userId}::uuid=${originalActorId}::uuid
                      THEN 'original_actor_current_authority' ELSE 'reconciliation_takeover' END AS access_basis
        `.execute(trx);
        if (!permission.rows[0]?.allowed) return { ok: false };
        await trx.insertInto('symphony.reconciliation_inbox_access_audit').values({
          id: randomUUID(), tenant_id: session.tenantId, reconciliation_id: reconciliationId,
          actor_user_id: session.userId, organization_id: organizationId,
          access_basis: permission.rows[0].access_basis as 'original_actor_current_authority' | 'reconciliation_takeover',
        }).execute();
        return { ok: true, data: decoded };
      });
    } catch {
      return { ok: false };
    }
  }
}

function actionFor(commandType: string, payload: Readonly<Record<string, unknown>>): Phase1AuthorityAction | undefined {
  switch (commandType) {
    case 'GrantCapacity': return 'capacity.grant';
    case 'RevokeCapacity': return 'capacity.revoke';
    case 'DelegateTaScope': return payload['operation'] === 'revoke' ? 'ta_scope.revoke' : 'ta_scope.grant';
    case 'SetReconciliationTakeover': return payload['operation'] === 'revoke'
      ? 'reconciliation.takeover.revoke' : 'reconciliation.takeover.grant';
    default: return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
