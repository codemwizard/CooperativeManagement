import { spawnSync } from 'node:child_process';
import path from 'node:path';
import pg from 'pg';
import { After, Given, When, Then } from '@cucumber/cucumber';
import type { SymphonyWorld } from '../packages/testkit/src/step-definitions/world.js';
import { WP4_2_FIXTURE } from '../packages/db/src/purge-seed.js';

const { Client } = pg;
const tenantId = WP4_2_FIXTURE.tenantId;
const orgId = 'b2000000-0000-4000-8000-000000000002';
const userId = 'b3000000-0000-4000-8000-000000000001';
const eventId = 'b5000000-0000-4000-8000-000000000001';
const itemId = 'b6000000-0000-4000-8000-000000000001';
const versionId = 'b6000000-0000-4000-8000-000000000002';
const enrollmentId = 'b7000000-0000-4000-8000-000000000001';
type PurgeWorld = SymphonyWorld & { admin?: pg.Client; catalogBefore?: Record<string, unknown[]>; auditCountBefore?: number; cliResult?: ReturnType<typeof spawnSync> };

After(async function (this: PurgeWorld) { await this.admin?.end().catch(() => undefined); });

Given('an active cooperative {string} with synthetic members', async function (this: PurgeWorld, _cooperative: string) {
  const connectionString = process.env['PHASE1_PURGE_TEST_ADMIN_DATABASE_URL'];
  if (!connectionString) throw new Error('Disposable PostgreSQL verifier did not provide its administrator connection.');
  this.admin = new Client({ connectionString });
  await this.admin.connect();
  const target = await this.admin.query<{ database_name: string; marker: string | null }>(
    `SELECT current_database() AS database_name, shobj_description(oid, 'pg_database') AS marker FROM pg_database WHERE datname=current_database()`,
  );
  if (target.rows[0]?.database_name !== 'symphony_phase1_test' || target.rows[0]?.marker !== 'symphony-disposable-test:v1') {
    throw new Error('Synthetic cooperative background is restricted to the marked disposable target.');
  }
});

Given('a test database with enrolled cooperatives, evidence and events', async function (this: PurgeWorld) {
  const connectionString = process.env['PHASE1_PURGE_TEST_ADMIN_DATABASE_URL'];
  if (!connectionString) throw new Error('Disposable PostgreSQL verifier did not provide its administrator connection.');
  if (!this.admin) { this.admin = new Client({ connectionString }); await this.admin.connect(); }
  const identity = await this.admin.query<{ database_name: string; marker: string | null }>(
    `SELECT current_database() AS database_name, shobj_description(oid, 'pg_database') AS marker FROM pg_database WHERE datname=current_database()`,
  );
  if (identity.rows[0]?.database_name !== 'symphony_phase1_test' || identity.rows[0]?.marker !== 'symphony-disposable-test:v1') {
    throw new Error('BDD purge target failed disposable database marker verification.');
  }
  this.catalogBefore = {};
  for (const table of ['symphony.capability_registry', 'symphony.position_catalog']) {
    const result = await this.admin.query(`SELECT to_jsonb(catalogue) AS row FROM ${table} catalogue ORDER BY to_jsonb(catalogue)::text`);
    this.catalogBefore[table] = result.rows.map(({ row }) => row);
    if (table === 'symphony.capability_registry' && result.rows.length === 0) {
      throw new Error('The capability registry catalogue is empty in the deterministic seed baseline.');
    }
  }
  const audit = await this.admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.purge_audit');
  this.auditCountBefore = audit.rows[0]!.count;
  await this.admin.query('BEGIN');
  try {
    await this.admin.query('INSERT INTO symphony.tenants (id,name) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name', [tenantId, WP4_2_FIXTURE.tenantName]);
    await this.admin.query(`INSERT INTO symphony.organizations (id,tenant_id,name,organization_kind) VALUES ($1,$2,'BDD enrolled cooperative','cooperative')`, [orgId, tenantId]);
    await this.admin.query(`INSERT INTO symphony.users (id,tenant_id,email,email_normalized,status) VALUES ($1,$2,'wp43@example.test','wp43@example.test','active')`, [userId, tenantId]);
    await this.admin.query(`INSERT INTO symphony.organization_enrollment (id,organization_id,enrolment_mode,initiator_user_id) VALUES ($1,$2,'assisted',$3)`, [enrollmentId, orgId, userId]);
    await this.admin.query(`INSERT INTO symphony.evidence_items (id,organization_id,track,evidence_type) VALUES ($1,$2,'C','BDD fixture evidence')`, [itemId, orgId]);
    await this.admin.query(`INSERT INTO symphony.evidence_versions (id,evidence_item_id,version_number,supplier_user_id,origin,stage) VALUES ($1,$2,1,$3,'cooperative_supplied','supplied')`, [versionId, itemId, userId]);
    await this.admin.query(`INSERT INTO symphony.domain_events (id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence) VALUES ($1,$2,$3,'Organization','BDDFixtureCreated','{}'::jsonb,transaction_timestamp(),1)`, [eventId, tenantId, orgId]);
    await this.admin.query('COMMIT');
  } catch (error) { await this.admin.query('ROLLBACK'); throw error; }
});

When('the purge-to-seed job runs', function (this: PurgeWorld) {
  const npmCli = process.env['npm_execpath'];
  const command = npmCli ? process.execPath : (process.platform === 'win32' ? 'npm.cmd' : 'npm');
  const args = npmCli ? [npmCli, 'run', 'purge:seed'] : ['run', 'purge:seed'];
  this.cliResult = spawnSync(command, args, {
    cwd: process.cwd(), encoding: 'utf8', windowsHide: true, timeout: 60_000, shell: !npmCli && process.platform === 'win32',
    env: { ...process.env, RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true', PHASE1_PURGE_ACTOR_IDENTITY: 'BDD-PRV-011' },
  });
  if (this.cliResult.error) throw new Error(`purge:seed could not start: ${this.cliResult.error.message}`);
  if (this.cliResult.status !== 0) throw new Error(`purge:seed failed with exit code ${this.cliResult.status}: ${this.cliResult.stderr}`);
});

Then('no tenant data remains', async function (this: PurgeWorld) {
  if (!this.admin) throw new Error('BDD database was not initialized.');
  const counts = await this.admin.query<{ table_name: string; count: number }>(`
    SELECT 'organizations' table_name, count(*)::int count FROM symphony.organizations WHERE tenant_id=$1 AND id<>$2
    UNION ALL SELECT 'users', count(*)::int FROM symphony.users WHERE tenant_id=$1
    UNION ALL SELECT 'enrollment', count(*)::int FROM symphony.organization_enrollment WHERE organization_id=$2
    UNION ALL SELECT 'evidence_items', count(*)::int FROM symphony.evidence_items WHERE id=$3
    UNION ALL SELECT 'evidence_versions', count(*)::int FROM symphony.evidence_versions WHERE id=$4
    UNION ALL SELECT 'domain_events', count(*)::int FROM symphony.domain_events WHERE id=$5`, [tenantId, WP4_2_FIXTURE.organizationId, itemId, versionId, eventId]);
  if (counts.rows.some(({ count }) => count !== 0)) throw new Error(`Purge left tenant fixture rows: ${JSON.stringify(counts.rows)}`);
  const baseline = await this.admin.query<{ tenant_count: number; tenant_name: string | null; organization_count: number; organization_name: string | null }>(
    `SELECT (SELECT count(*)::int FROM symphony.tenants WHERE id=$1) tenant_count,
            (SELECT name FROM symphony.tenants WHERE id=$1) tenant_name,
            (SELECT count(*)::int FROM symphony.organizations WHERE id=$2 AND tenant_id=$1) organization_count,
            (SELECT name FROM symphony.organizations WHERE id=$2 AND tenant_id=$1) organization_name`,
    [tenantId, WP4_2_FIXTURE.organizationId],
  );
  if (baseline.rows[0]?.tenant_count !== 1 || baseline.rows[0]?.tenant_name !== WP4_2_FIXTURE.tenantName
    || baseline.rows[0]?.organization_count !== 1 || baseline.rows[0]?.organization_name !== WP4_2_FIXTURE.organizationName) {
    throw new Error('Deterministic synthetic tenant and demo organization baseline is missing.');
  }
});

Then('the seed catalogues, roles and demo tenant exist', async function (this: PurgeWorld) {
  if (!this.admin || !this.catalogBefore) throw new Error('BDD database snapshot is unavailable.');
  for (const table of ['symphony.capability_registry', 'symphony.position_catalog']) {
    const rows = await this.admin.query(`SELECT to_jsonb(catalogue) AS row FROM ${table} catalogue ORDER BY to_jsonb(catalogue)::text`);
    if (JSON.stringify(rows.rows.map(({ row }) => row)) !== JSON.stringify(this.catalogBefore[table])) throw new Error(`${table} changed during purge/reseed.`);
  }
  const role = await this.admin.query<{ superuser: boolean; createdb: boolean; createrole: boolean; bypassrls: boolean; inherits_app: boolean }>(`
    SELECT purger.rolsuper superuser, purger.rolcreatedb createdb, purger.rolcreaterole createrole, purger.rolbypassrls bypassrls,
           pg_has_role(purger.oid, app.oid, 'MEMBER') inherits_app
      FROM pg_roles purger CROSS JOIN pg_roles app WHERE purger.rolname='symphony_phase1_purger' AND app.rolname='symphony_app'`);
  if (!role.rows[0] || role.rows[0].superuser || role.rows[0].createdb || role.rows[0].createrole || role.rows[0].bypassrls || role.rows[0].inherits_app) {
    throw new Error('Dedicated purger role is missing or over-privileged.');
  }
  const seed = await this.admin.query<{ id: string; name: string }>('SELECT id::text,name FROM symphony.organizations WHERE id=$1', [WP4_2_FIXTURE.organizationId]);
  if (seed.rows[0]?.name !== WP4_2_FIXTURE.organizationName) throw new Error('Expected deterministic demo cooperative was not reseeded.');
});

Then('a purge audit record is written', async function (this: PurgeWorld) {
  if (!this.admin || this.auditCountBefore === undefined) throw new Error('BDD audit baseline is unavailable.');
  const audit = await this.admin.query<{ actor_identity: string; operation_version: string; table_counts: Record<string, number> }>(
    `SELECT actor_identity,operation_version,table_counts FROM symphony.purge_audit WHERE actor_identity='BDD-PRV-011' ORDER BY recorded_at DESC,id DESC LIMIT 1`);
  const record = audit.rows[0];
  if (!record || record.operation_version !== WP4_2_FIXTURE.operationVersion || Object.values(record.table_counts).every((count) => count === 0)) throw new Error('Durable purge audit record is absent or incomplete.');
  const count = await this.admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.purge_audit');
  if (count.rows[0]!.count <= this.auditCountBefore) throw new Error('Purge audit did not persist independently of the CLI result.');
  await this.admin.end();
  this.admin = undefined;
});
