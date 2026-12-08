import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');
const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

describe('REM-WP4.3 purge CLI and live BDD contracts', () => {
  it('exposes the real CLI and work-package acceptance commands', () => {
    expect(packageJson.scripts['purge:seed']).toContain('tools/purge_seed_cli.ts');
    expect(packageJson.scripts['test:bdd:wp4.3']).toContain('--work-package REM-WP4.3');
    expect(packageJson.scripts['verify:wp4.3']).toContain('test:bdd:wp4.3');
  });

  it('maps PRV-011 to WP4.3 and requires observable database assertions', () => {
    const map = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/bdd-work-package-map.json'), 'utf8')) as {
      scenarios: { id: string; owner_tasks: string[]; required_path: string }[];
    };
    const scenario = map.scenarios.find((entry) => entry.id === 'BDD-PRV-011');
    expect(scenario?.owner_tasks).toContain('REM-WP4.3');
    expect(scenario?.required_path).toContain('purge command');
    expect(scenario?.required_path).toContain('durable audit');

    const steps = readFileSync(path.join(root, 'tools/wp4_3-purge-live-steps.ts'), 'utf8');
    expect(steps).toContain("spawnSync(command, args");
    expect(steps).toContain("'purge:seed'");
    expect(steps).toContain('symphony.purge_audit');
    expect(steps).toContain('symphony.capability_registry');
    expect(steps).toContain('WP4_2_FIXTURE.tenantName');
    expect(steps).toContain('capability registry catalogue is empty');
    expect(steps).not.toContain('PurgeSeedService');
  });

  it('deletes evidence versions before their referenced evidence items', () => {
    const matrix = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/purge-table-policy-matrix.json'), 'utf8')) as { delete_dependency_order: string[] };
    expect(matrix.delete_dependency_order.indexOf('evidence_versions')).toBeLessThan(matrix.delete_dependency_order.indexOf('evidence_items'));
  });

  it('uses a dedicated Cucumber profile and routes the canonical phase-one runner to live purge acceptance', () => {
    const cucumber = readFileSync(path.join(root, 'cucumber.cjs'), 'utf8');
    const liveProfile = cucumber.split('wp43:')[1]?.split('\n  },')[0] ?? '';
    expect(liveProfile).toContain('tools/wp4_3-purge-live-steps.ts');
    expect(liveProfile).not.toContain('data-mode-steps.ts');

    const runner = readFileSync(path.join(root, 'tools/run_phase1_bdd.mjs'), 'utf8');
    expect(runner).toContain("'REM-WP4.3'");
    expect(runner).toContain('runLivePurgeBdd');
    expect(runner).toContain('BDD-PRV-011');
    const disposableRunner = readFileSync(path.join(root, 'tools/run_wp4_3_purge_bdd.mjs'), 'utf8');
    expect(disposableRunner).toContain('db:seed:capabilities');
    expect(disposableRunner).not.toContain("adminRole !== 'postgres'");
    expect(disposableRunner).toContain('localTestDatabaseUrl');
    expect(disposableRunner).not.toContain('docker');
    expect(disposableRunner).not.toContain('initdb');
    expect(disposableRunner).not.toContain('pg_ctl');
    expect(disposableRunner).toContain('CREATE DATABASE');
    expect(disposableRunner).toContain('PHASE1_TEST_ADMIN_DATABASE_URL');
    expect(disposableRunner).toContain('REVOKE CONNECT ON DATABASE');
    expect(disposableRunner).toContain('postgresService');
    expect(disposableRunner).toContain("writeFile(report, '[]\\n', 'utf8')");
  });

  it('preserves pre-provisioned PostgreSQL login credentials for later BDD migrations', () => {
    const runner = readFileSync(path.join(root, 'tools/run_wp4_3_purge_bdd.mjs'), 'utf8');
    const bootstrap = readFileSync(path.join(root, 'tools/bootstrap_wp1_5_database.mjs'), 'utf8');
    expect(runner).not.toContain('rolpassword');
    expect(runner).not.toContain('ALTER ROLE ${quoteIdentifier(name)} PASSWORD');
    expect(runner).toContain('PHASE1_PURGE_TEST_DATABASE_URL');
    expect(runner).toContain('verifyMigrationRoleStillAuthenticates');
    expect(bootstrap).toContain('PHASE1_PURGE_TEST_DATABASE_URL');
  });
});
