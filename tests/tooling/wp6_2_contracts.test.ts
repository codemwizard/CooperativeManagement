import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');
const read = (relative: string) => readFileSync(path.join(root, relative), 'utf8');

describe('REM-WP6.2 demo authorization and controls contract', () => {
  it('exposes isolated API, browser, and production bundle acceptance commands', () => {
    const scripts = JSON.parse(read('package.json')).scripts as Record<string, string>;
    expect(scripts['test:api:wp6.2'] ?? '').toContain('demo-reset');
    expect(scripts['test:workspace:wp6.2'] ?? '').toContain('DemoPanel.test.tsx');
    expect(scripts['verify:wp6.2'] ?? '').toContain('run_wp6_2_demo_tests.mjs');
    expect(scripts['verify:wp6.2'] ?? '').toContain('verify_wp6_2_demo_bundle.mjs');
  });

  it('keeps the API reset server-scoped and separate from the purge service', () => {
    const route = read('apps/api/src/routes/demo-reset.ts');
    expect(route).toContain('request.authSession');
    expect(route).toContain('decision.tenantId');
    expect(route).toContain("fastify.get('/demo/status'");
    expect(route).not.toContain('purgeAndReseed');
    expect(route).not.toContain('purge:seed');
    expect(route).toContain("aggregate_type = $4");
    const main = read('apps/api/src/main.ts');
    expect(main).toContain("config.runtimeProfile === 'demo' ? { demo: createDemoResetRoutes");
  });

  it('mounts demo controls only behind the build flag and connects confirmation to the same-origin reset client', () => {
    const shell = read('apps/workspace/src/shell/AppShell.tsx');
    expect(shell).toContain("import.meta.env.VITE_DEMO === 'true'");
    expect(shell).toContain('DEMO_CONTROLS_ENABLED && demoResetAvailable && <DemoPanel onReset={resetDemoFixture} />');
    expect(shell).toContain('readDemoResetAvailability()');
    const panelTest = read('apps/workspace/src/demo/DemoPanel.test.tsx');
    expect(panelTest).toContain('requires confirmation');
    expect(panelTest).toContain('announces a denied server reset');
    const vite = read('apps/workspace/vite.config.ts');
    expect(vite).toContain("'/demo': { target: process.env.VITE_AUTH_API_TARGET");
    expect(vite).toContain("process.env.RUNTIME_PROFILE === 'demo'");
  });

  it('runs the two mapped demo scenarios as active WP6.2 acceptance', () => {
    const features = read('features/10_workspace_and_capabilities.feature');
    for (const id of ['BDD-UXW-010', 'BDD-UXW-011']) {
      const tagLine = features.split(/\r?\n/).find((line) => line.includes(`@${id}`)) ?? '';
      expect(tagLine).not.toMatch(/@wip\b/);
    }
    const map = JSON.parse(read('evidence/phase1/bdd-work-package-map.json')) as { scenarios: { id: string; owner_tasks: string[] }[] };
    for (const id of ['BDD-UXW-010', 'BDD-UXW-011']) {
      expect(map.scenarios.find((entry) => entry.id === id)?.owner_tasks).toContain('REM-WP6.2');
    }
  });

  it('runs migrations as the restricted migrator role instead of the database administrator', () => {
    const runner = read('tools/run_wp6_2_demo_tests.mjs');
    expect(runner).toContain('MIGRATION_TEST_DATABASE_URL');
    expect(runner).toContain('assertDisposableDatabaseAdministrator');
    expect(runner).not.toContain("adminBase.username) !== 'postgres'");
    expect(runner).toContain("writeFileSync(reportPath, '[]\\n', 'utf8')");
    expect(runner).toContain("migrationUrl.username = 'symphony_migrator'");
    expect(runner).toContain('roleContractErrors');
    expect(runner).toContain('rolbypassrls');
    expect(runner).toContain("REVOKE symphony_outbox_writer FROM symphony_migrator");
    expect(runner).toContain('previousMigratorPasswordVerifier');
    expect(runner).not.toMatch(/const migrationUrl = setDatabase\(adminBase, database\);\s*const migration = run/);
  });
});
