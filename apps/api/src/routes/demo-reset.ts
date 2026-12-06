import type { FastifyPluginAsync } from 'fastify';
import type { Pool } from 'pg';
import type { ApiRuntimeConfig } from '../runtime-config.js';
import { authorizeDemoReset } from '../demo-reset-authorization.js';

export interface DemoResetTargetInspector {
  inspect(): Promise<{ tenantId: string; marker: string; databaseIsDisposable: boolean; dataIsSynthetic: boolean } | null>;
}

export interface DemoResetRouteOptions {
  readonly runtime: ApiRuntimeConfig;
  readonly scope: { readonly actorId?: string; readonly tenantId?: string; readonly targetMarker?: string; readonly syntheticOnly?: boolean };
  readonly inspector: DemoResetTargetInspector;
  readonly resetDemoTenant: (tenantId: string) => Promise<void>;
}

/** Mounts the narrow demo reset endpoint. Caller-provided IDs and UI build flags are ignored. */
export function createDemoResetRoutes(options: DemoResetRouteOptions): FastifyPluginAsync {
  return async (fastify) => {
    fastify.get('/demo/status', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const preliminary = authorizeDemoReset({ runtime: options.runtime, scope: options.scope, session, targetProof: null });
      if (preliminary.allowed || preliminary.reason !== 'target_marker_unverified') {
        return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
      }
      const targetProof = await options.inspector.inspect().catch(() => null);
      const decision = authorizeDemoReset({ runtime: options.runtime, scope: options.scope, session, targetProof });
      if (!decision.allowed) return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
      return reply.status(200).send({ available: true, scope: 'control fixture only' });
    });

    fastify.post('/demo/reset', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });

      // Deny invalid profiles, configuration, actor, and tenant before catalog inspection.
      const preliminary = authorizeDemoReset({
        runtime: options.runtime,
        scope: options.scope,
        session,
        targetProof: null,
      });
      if (preliminary.allowed || preliminary.reason !== 'target_marker_unverified') {
        return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
      }

      const targetProof = await options.inspector.inspect().catch(() => null);
      const decision = authorizeDemoReset({
        runtime: options.runtime,
        scope: options.scope,
        session,
        targetProof,
      });
      if (!decision.allowed) return reply.status(403).send({ code: 'NOT_AUTHORIZED' });

      try {
        await options.resetDemoTenant(decision.tenantId);
        request.log.info({ event: 'demo.fixture_reset.completed', operation: 'phase1-demo-control-v1' }, 'Synthetic demo fixture reset completed');
        return reply.status(200).send({ ok: true });
      } catch {
        return reply.status(503).send({ code: 'SERVICE_UNAVAILABLE' });
      }
    });
  };
}

export interface DemoResetTargetInspectorOptions {
  readonly pool: Pool;
  readonly databaseUrl: string;
  readonly scope: DemoResetRouteOptions['scope'];
  readonly syntheticOnly: boolean;
}

/** Verifies the demo DB marker and fixed control-fixture row using the restricted app connection. */
export function createPostgresDemoResetTargetInspector(options: DemoResetTargetInspectorOptions): DemoResetTargetInspector {
  return {
    async inspect() {
      if (!options.scope.tenantId || !options.scope.targetMarker) return null;
      const configuredUrl = new URL(options.databaseUrl);
      const client = await options.pool.connect();
      try {
        await client.query('BEGIN');
        await client.query("SELECT set_config('app.tenant_id', $1, true)", [options.scope.tenantId]);
        const target = await client.query<{
          database_name: string; marker: string | null; role_name: string; is_superuser: boolean; bypasses_rls: boolean;
          is_app_role: boolean; inherits_purger: boolean; fixture_exists: boolean;
        }>(`SELECT current_database() AS database_name,
                   shobj_description(database.oid, 'pg_database') AS marker,
                   current_user AS role_name,
                   role.rolsuper AS is_superuser,
                   role.rolbypassrls AS bypasses_rls,
                   role.rolname = 'symphony_app' AS is_app_role,
                   pg_has_role(role.oid, purger.oid, 'MEMBER') AS inherits_purger,
                   EXISTS (SELECT 1 FROM symphony.aggregate_states state
                            WHERE state.id = 'a6200000-0000-4000-8000-000000000001'::uuid
                              AND state.tenant_id = $1::uuid
                              AND state.aggregate_type = 'demo_control_state') AS fixture_exists
              FROM pg_database database
              JOIN pg_roles role ON role.rolname = current_user
              JOIN pg_roles purger ON purger.rolname = 'symphony_phase1_purger'
             WHERE database.datname = current_database()`, [options.scope.tenantId]);
        const row = target.rows[0];
        const expectedHost = ['localhost', '127.0.0.1', '::1'].includes(configuredUrl.hostname);
        const databaseIsDisposable = Boolean(row && row.database_name.endsWith('_demo')
          && row.marker === options.scope.targetMarker && options.scope.syntheticOnly === true
          && options.syntheticOnly && expectedHost);
        const dataIsSynthetic = Boolean(row && row.is_app_role && !row.is_superuser && !row.bypasses_rls
          && !row.inherits_purger && row.fixture_exists && options.syntheticOnly);
        await client.query('ROLLBACK');
        return row ? {
          tenantId: options.scope.tenantId,
          marker: row.marker ?? '',
          databaseIsDisposable,
          dataIsSynthetic,
        } : null;
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

export const DEMO_CONTROL_FIXTURE = Object.freeze({
  aggregateId: 'a6200000-0000-4000-8000-000000000001',
  aggregateType: 'demo_control_state',
  baseline: Object.freeze({ fixture: 'phase1-demo-control-v1', persona: 'secretary', demoDate: '2026-01-01' }),
});

/** Resets exactly the pre-provisioned, non-business demo-control fixture row under RLS. */
export async function resetPostgresDemoControlFixture(pool: Pool, tenantId: string): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const result = await client.query(
      `UPDATE symphony.aggregate_states
          SET state = $1::jsonb, version = version + 1
        WHERE id = $2::uuid AND tenant_id = $3::uuid AND aggregate_type = $4`,
      [JSON.stringify(DEMO_CONTROL_FIXTURE.baseline), DEMO_CONTROL_FIXTURE.aggregateId, tenantId, DEMO_CONTROL_FIXTURE.aggregateType],
    );
    if (result.rowCount !== 1) throw new Error('The configured synthetic demo reset fixture is missing.');
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export function readDemoResetScope(environment: NodeJS.ProcessEnv): DemoResetRouteOptions['scope'] {
  return {
    ...(environment['DEMO_ACTOR_ID'] ? { actorId: environment['DEMO_ACTOR_ID'] } : {}),
    ...(environment['DEMO_TENANT_ID'] ? { tenantId: environment['DEMO_TENANT_ID'] } : {}),
    ...(environment['DEMO_TARGET_MARKER'] ? { targetMarker: environment['DEMO_TARGET_MARKER'] } : {}),
    syntheticOnly: environment['SYNTHETIC_ONLY'] === 'true',
  };
}
