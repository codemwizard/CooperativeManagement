import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { wp43PostgresDockerSpec } from '../../tools/wp4_3_postgres_docker.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

describe('REM-WP4.3 purge CLI and live BDD contracts', () => {
  it('builds an isolated PostgreSQL 18 Docker command without exposing credentials in argv', () => {
    const spec = wp43PostgresDockerSpec({
      containerName: 'codex-wp4-3-0123456789ab',
      port: 55_432,
      adminRole: 'symphony',
      adminPassword: 'private-test-password',
    });
    expect(spec.args).toContain('postgres:18.0-alpine');
    expect(spec.args).toContain('127.0.0.1:55432:5432');
    expect(spec.args).toContain('--rm');
    expect(spec.args).not.toContain('private-test-password');
    expect(spec.environment).toMatchObject({
      POSTGRES_USER: 'symphony',
      POSTGRES_PASSWORD: 'private-test-password',
      POSTGRES_DB: 'postgres',
      POSTGRES_INITDB_ARGS: '--encoding=UTF8 --locale=C',
    });
  });

  it('rejects an unowned container name, invalid port and missing credentials', () => {
    expect(() => wp43PostgresDockerSpec({ containerName: 'postgres', port: 55432, adminRole: 'symphony', adminPassword: 'secret' }))
      .toThrow(/owned generated name/);
    expect(() => wp43PostgresDockerSpec({ containerName: 'codex-wp4-3-0123456789ab', port: 0, adminRole: 'symphony', adminPassword: 'secret' }))
      .toThrow(/port is invalid/);
    expect(() => wp43PostgresDockerSpec({ containerName: 'codex-wp4-3-0123456789ab', port: 55432, adminRole: 'symphony', adminPassword: '' }))
      .toThrow(/credentials are required/);
  });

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
    expect(disposableRunner).toContain('wp43PostgresDockerSpec');
    expect(disposableRunner).toContain("run('docker'");
    expect(disposableRunner).toContain("spawnSync('docker', ['stop'");
    expect(disposableRunner).not.toContain("run('initdb'");
    expect(disposableRunner).not.toContain("run('pg_ctl'");
    expect(disposableRunner).toContain("writeFile(report, '[]\\n', 'utf8')");
  });
});
