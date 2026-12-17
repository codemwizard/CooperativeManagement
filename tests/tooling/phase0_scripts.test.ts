import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { workspacePath } from '../../packages/testkit/src/step-definitions/workspace-path.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const scripts = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).scripts;
const compose = readFileSync(path.join(root, 'docker-compose.yml'), 'utf8');
const workflow = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8').replace(/\r\n/g, '\n');
const cucumber = readFileSync(path.join(root, 'cucumber.cjs'), 'utf8').replace(/\r\n/g, '\n');
const phase1BddRunner = readFileSync(path.join(root, 'tools/run_phase1_bdd.mjs'), 'utf8');
const e2eRunner = readFileSync(path.join(root, 'tools/run_e2e.mjs'), 'utf8');
const tempDirectories: string[] = [];

afterEach(() => {
  for (const directory of tempDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('Phase 0 script contracts', () => {
  it('runs the database administrator privilege contract test in the phase zero check', () => {
    expect(scripts['test:phase0-contract']).toContain('tests/tooling/phase0_migration_role.test.ts');
  });

  it('resolves BDD workspace fixtures relative to the checkout on any operating system', () => {
    const appRoot = path.join(root, 'apps', 'workspace');
    expect(workspacePath()).toBe(appRoot);
    for (const entry of [
      'vite.config.ts',
      'index.html',
      'src/main.tsx',
      'src/shell/AppShell.tsx',
      'src/routes/LoginPage.tsx',
      'src/shell/LeftNav.tsx',
    ]) {
      expect(existsSync(workspacePath(...entry.split('/'))), `${entry} should resolve inside the checkout`).toBe(true);
    }
  });

  it('defines each mandatory command and points it at its real operation', () => {
    const commandTargets = new Map([
      ['db:start', 'docker compose up --wait db -d'],
      ['db:stop', 'docker compose stop db'],
      ['db:migrate', 'packages/db/src/migrate.ts'],
      ['db:migrate:test', 'tools/run_test_database_migrations.mjs'],
      ['test:unit', 'npm run test:unit --workspace @symphony/domain'],
      ['test:bdd:phase0', 'cucumber-js --config cucumber.cjs'],
      ['verify:trace', 'tools/verify-trace.ts'],
      ['verify:arch', '--config .dependency-cruiser.cjs'],
    ]);

    for (const [name, target] of commandTargets) {
      expect(scripts[name], `${name} must be defined`).toContain(target);
      if (target.endsWith('.ts')) expect(existsSync(path.join(root, target))).toBe(true);
    }
    const testMigrationRunner = readFileSync(path.join(root, 'tools/run_test_database_migrations.mjs'), 'utf8');
    expect(testMigrationRunner).toContain('packages/db/src/migrate.ts');
    const domainPackage = JSON.parse(readFileSync(path.join(root, 'packages/domain/package.json'), 'utf8'));
    expect(domainPackage.scripts['test:unit']).toContain('tools/run_domain_unit_tests.mjs');
    expect(existsSync(path.join(root, 'tools/run_domain_unit_tests.mjs'))).toBe(true);
    expect(testMigrationRunner).toContain('MIGRATION_TEST_DATABASE_URL');
    expect(testMigrationRunner).toContain("databaseName.endsWith('_test')");
    expect(scripts['test:db:migrations']).toContain('tools/run_migration_test_gate.mjs');
    expect(scripts['test:db:migrations']).toContain('--env-file-if-exists=.env.local');
    expect(scripts['test:db:isolated']).toContain('tools/run_migration_test_gate.mjs --full-db');
    expect(scripts['verify:legacy-floor']).toContain('npm run test');
    expect(scripts['verify:all']).toContain('npm run test:e2e');
  });

  it('keeps OpenBao-backed WP3.2 hooks out of unrelated BDD profiles', () => {
    const defaultProfile = cucumber.split(/^  phase1:/m, 1)[0] ?? '';
    const phase1Profile = cucumber.split(/^  phase1:/m, 2)[1]?.split(/^  wp61:/m, 1)[0] ?? '';
    const wp32Profile = cucumber.split(/^  wp32:/m, 2)[1]?.split(/^  wp31:/m, 1)[0] ?? '';
    expect(defaultProfile).not.toContain('tools/wp3_2-privacy-live-steps.ts');
    expect(phase1Profile).toContain('tools/wp3_2-privacy-live-steps.ts');
    expect(wp32Profile).toContain('tools/wp3_2-privacy-live-steps.ts');
    expect(scripts['test:bdd']).toContain('--profile phase1');
    expect(phase1BddRunner).toContain("['wp32', ['BDD-PRV-001', 'BDD-PRV-002', 'BDD-PRV-003', 'BDD-PRV-004']]");
    expect(phase1BddRunner).toContain('!livePrivacyIds.has(scenario.id)');
    expect(phase1BddRunner).toContain('runLivePrivacyBdd(profile, ids)');
    expect(scripts['test:bdd:phase0']).toContain('--profile default');
    expect(scripts['test:bdd:wp1.5']).toContain('--profile default');
  });

  it('pre-transforms both Vite app entrypoints before starting browser workers', () => {
    expect(e2eRunner).toContain("await legacyServer?.transformRequest('/src/main.tsx')");
    expect(e2eRunner).toContain("await workspaceServer.transformRequest('/src/main.tsx')");
    expect(e2eRunner.indexOf("await legacyServer?.transformRequest('/src/main.tsx')"))
      .toBeLessThan(e2eRunner.indexOf('exitCode = await runPlaywright()'));
  });

  it('uses one browser worker for the legacy end-to-end suite by default', () => {
    const playwright = readFileSync(path.join(root, 'playwright.config.ts'), 'utf8');
    expect(playwright).toMatch(/^\s*workers:\s*1,?\s*$/m);
  });

  it('preserves the Phase 0 gate exit code when tee captures its log', () => {
    const gateStep = workflow.match(/^[ \t]*-[ \t]*name: Run the mandatory Phase 0 gate[ \t]*\n(?<step>(?:(?!^[ \t]*-[ \t]*name:).*(?:\n|$))*)/m)?.groups?.step ?? '';
    expect(gateStep).toContain('shell: bash');
    expect(gateStep).toMatch(/run:\s*npm run verify:phase0\s+2>&1\s+\|\s+tee\s+/);
  });

  it('uses GitHub Bash pipefail defaults for every verification log pipeline', () => {
    expect(workflow).toMatch(/^defaults:\s*\r?\n  run:\s*\r?\n    shell:\s*bash\s*$/m);
    expect([...workflow.matchAll(/\|\s*tee\s+(artifacts\/[^\s]+)/g)].map((match) => match[1])).toEqual([
      'artifacts/phase0-gate.raw.log',
      'artifacts/phase1-command-contract.raw.log',
      'artifacts/phase1-db-migrate.raw.log',
      'artifacts/phase1-gate.raw.log',
      'artifacts/role-bootstrap.raw.log',
      'artifacts/db-migrate.raw.log',
      'artifacts/db-integration.raw.log',
      'artifacts/wp5.4-browser.raw.log',
      'artifacts/wp5.5-bdd.raw.log',
      'artifacts/wp6.1-routes.raw.log',
      'artifacts/bdd-wp1.5.raw.log',
      'artifacts/role-finalizer.raw.log',
      'artifacts/phase2-process.raw.log',
      'artifacts/phase2-post-merge.raw.log',
      'artifacts/v5/wp-start.raw.log',
      'artifacts/verify-all.raw.log',
    ]);
  });

  it.skipIf(process.platform === 'win32')('does not let tee mask a failing verification command', () => {
    const directory = mkdtempSync(path.join(os.tmpdir(), 'phase0-pipefail-contract-'));
    tempDirectories.push(directory);
    const logPath = path.join(directory, 'captured.log');
    const pipeline = `node -e "process.exit(23)" 2>&1 | tee "${logPath.replace(/\\/g, '/')}"`;
    const result = spawnSync('bash', ['--noprofile', '--norc', '-e', '-o', 'pipefail', '-c', pipeline], {
      cwd: root,
      encoding: 'utf8',
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(23);
    expect(existsSync(logPath)).toBe(true);
  });

  it('uses the installed Node/npm toolchain and retains raw output for each CI gate', () => {
    expect(workflow).toContain('node --version');
    expect(workflow).toContain('npm --version');
    expect(workflow).toContain('test "$(command -v npm)" = "$NPM_BIN"');
    expect(workflow).not.toMatch(/npm\s+install\s+--global\s+npm@/i);
    expect(workflow).toContain('bash tools/prepare_ci_npm.sh');
    expect([...workflow.matchAll(/run: bash tools\/prepare_ci_npm\.sh/g)]).toHaveLength(10);
    expect(workflow).toContain('tools/prepare_ci_npm.sh');
    expect(workflow).toContain('artifacts/phase0-gate.raw.log');
    expect(workflow).toContain('artifacts/role-bootstrap.raw.log');
    expect(workflow).toContain('artifacts/db-migrate.raw.log');
    expect(workflow).toContain('artifacts/db-integration.raw.log');
    expect(workflow).toContain('artifacts/bdd-wp1.5.raw.log');
    expect(workflow).toContain('artifacts/role-finalizer.raw.log');
    expect(workflow).toContain('wp1.5-db-evidence-${{ github.sha }}');
    expect(workflow).toContain('artifacts/verify-all.raw.log');
    expect(workflow).toContain("SYNTHETIC_ONLY: 'true'");
    expect(workflow).toContain('NODE_ENV: test');
  });

  it('provides an isolated OpenBao Transit service to live API acceptance in CI', () => {
    const databaseJob = workflow.split(/^  db-integration:/m, 2)[1]?.split(/^  legacy-e2e:/m, 1)[0] ?? '';
    expect(databaseJob).toContain('image: ghcr.io/openbao/openbao:2.7.3');
    expect(databaseJob).toContain('OPENBAO_ADDR: http://127.0.0.1:8200');
    expect(databaseJob).toContain('OPENBAO_TOKEN: phase1-ci-openbao-token');
    expect(databaseJob).toContain('OPENBAO_TRANSIT_ENCRYPTION_KEY');
    expect(databaseJob).toContain('OPENBAO_TRANSIT_HMAC_KEY');
    expect(databaseJob).toContain('/v1/sys/mounts/transit');
    expect(databaseJob).toContain('/v1/transit/keys/$OPENBAO_TRANSIT_ENCRYPTION_KEY');
    expect(databaseJob).toContain('/v1/transit/keys/$OPENBAO_TRANSIT_HMAC_KEY');
  });

  it('leaves schema changes to the ordered migration runner, not PostgreSQL init hooks', () => {
    const dbService = compose.split(/^  db-test:/m, 1)[0];
    expect(dbService).not.toMatch(/docker-entrypoint-initdb\.d/);
    expect(scripts['db:migrate']).toContain('packages/db/src/migrate.ts');
  });

  it('mounts persistent and ephemeral PostgreSQL 18 data at the image data root', () => {
    const [dbService, dbTestAndVolumes] = compose.split(/^  db-test:/m);
    const dbTestService = dbTestAndVolumes?.split(/^volumes:/m, 1)[0] ?? '';
    expect(dbService).toContain('pgdata:/var/lib/postgresql');
    expect(dbService).not.toContain('/var/lib/postgresql/data');
    expect(dbTestService).toContain('- /var/lib/postgresql');
    expect(dbTestService).not.toContain('/var/lib/postgresql/data');
  });

  it('builds a clean legacy bundle before validating or exercising it', () => {
    expect(scripts['verify:legacy-floor']).toMatch(/^npm run build\s*&&/);
    expect(scripts['verify:all']).toContain('npm run verify:legacy-floor');
    expect(scripts['verify:all']).toContain('npm run test:e2e');
  });

  it('runs required Phase 0 checks in order without optional or Phase 1 commands', () => {
    const aggregate = scripts['verify:phase0'];
    const required = [
      'test:toolchain', 'verify:toolchain', 'verify:archive-hygiene', 'typecheck:v4',
      'verify:arch', 'test:unit', 'test:db:migrations', 'test:bdd:phase0', 'verify:trace',
      'test:a11y', 'verify:legacy-floor',
    ];
    let previousIndex = -1;
    for (const name of required) {
      const match = new RegExp(`npm run ${name}(?=\\s|$)`).exec(aggregate);
      const index = match?.index ?? -1;
      expect(index, `${name} must be present`).toBeGreaterThan(previousIndex);
      previousIndex = index;
    }
    expect(aggregate).toContain('&&');
    expect(aggregate).not.toMatch(/--if-present|test:e2e|test:api|purge:seed|test:command/);
    expect(aggregate).not.toMatch(/npm run test:bdd(?=\s|$)/);
    expect(scripts['test:bdd:phase0']).toContain('@phase0 and not @wip');
  });

  it('routes migration checks through the isolated least-privilege role bootstrap contract', () => {
    const gate = readFileSync(path.join(root, 'tools/run_migration_test_gate.mjs'), 'utf8');
    expect(gate).toContain("from './phase0-migration-role.mjs'");
    expect(gate).toContain('MIGRATION_TEST_DATABASE_URL: migrationUrl');
    expect(gate).toContain("'REVOKE symphony_outbox_writer FROM symphony_migrator'");
    expect(gate).toContain('DROP ROLE IF EXISTS');
    expect(gate).toContain("spawnSync(command, args");
    expect(gate).toContain("process.argv.includes('--full-db')");
    expect(gate).toContain("const packageScript = fullDatabaseSuite ? 'test:db' : 'test:migrations'");
    expect(gate).toContain("'symphony_phase1_purger'");
    expect(gate).toContain('LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD');
    expect(gate).not.toMatch(/console\.(log|error)\([^\n]*(adminUrl|migrationUrl|temporaryPassword)/);
  });

  it('provisions the restricted purge role before WP1.5 bootstrap migrations', () => {
    const bootstrap = readFileSync(path.join(root, 'tools/bootstrap_wp1_5_database.mjs'), 'utf8');
    const finalizer = readFileSync(path.join(root, 'tools/finalize_wp1_5_database.mjs'), 'utf8');
    expect(bootstrap).toContain("'symphony_phase1_purger'");
    expect(bootstrap).toContain('CREATE ROLE symphony_phase1_purger LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS');
    expect(bootstrap).not.toContain('TO symphony_phase1_purger');
    expect(finalizer).toContain("'symphony_phase1_purger'");
    expect(finalizer).toContain('symphony_phase1_purger final role attributes or memberships violate');
  });

  it('keeps opaque session lookup available under forced RLS without opening session mutations', () => {
    const migration = readFileSync(path.join(root, 'migrations/0047_auth_session_lookup_rls.sql'), 'utf8');
    expect(migration).toContain('CREATE POLICY auth_sessions_migrator_token_lookup');
    expect(migration).toContain('FOR SELECT TO symphony_migrator');
    expect(migration).toContain('CREATE POLICY auth_sessions_tenant_select_scope');
    expect(migration).toContain("OR current_user = 'symphony_migrator'");
    expect(migration).toContain('CREATE POLICY auth_sessions_tenant_insert_scope');
    expect(migration).toContain('CREATE POLICY auth_sessions_tenant_update_scope');
    expect(migration).toContain('CREATE POLICY auth_sessions_tenant_delete_scope');
    const exceptionPosition = migration.indexOf("OR current_user = 'symphony_migrator'");
    const insertPolicyPosition = migration.indexOf('CREATE POLICY auth_sessions_tenant_insert_scope');
    expect(exceptionPosition).toBeGreaterThanOrEqual(0);
    expect(exceptionPosition).toBeLessThan(insertPolicyPosition);
    expect(migration.slice(insertPolicyPosition)).not.toContain("current_user = 'symphony_migrator'");
  });

  it('proves failure in a mandatory command stops later commands', () => {
    const directory = mkdtempSync(path.join(os.tmpdir(), 'phase0-script-contract-'));
    tempDirectories.push(directory);
    const marker = path.join(directory, 'must-not-exist.txt');
    const childPackage = {
      private: true,
      scripts: {
        fail: 'node -e "process.exit(23)"',
        later: `node -e "require('node:fs').writeFileSync('${marker.replace(/\\/g, '/')}', 'ran')"`,
        aggregate: 'npm run fail && npm run later',
      },
    };
    writeFileSync(path.join(directory, 'package.json'), JSON.stringify(childPackage));
    const npmExecPath = process.env.npm_execpath;
    const command = npmExecPath ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const args = npmExecPath ? [npmExecPath, 'run', 'aggregate'] : ['run', 'aggregate'];
    const result = spawnSync(command, args, {
      cwd: directory,
      encoding: 'utf8',
      shell: !npmExecPath && process.platform === 'win32',
    });
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
  });
});
