import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');
const databaseVariables = [
  'PHASE1_TEST_ADMIN_DATABASE_URL',
  'MIGRATION_TEST_DATABASE_URL',
  'PHASE1_TEST_APP_DATABASE_URL',
];

describe.each([
  ['WP4.3 purge BDD', 'tools/run_wp4_3_purge_bdd.mjs', 'WP4_3_ARTIFACT_DIR'],
  ['WP6.2 demo BDD', 'tools/run_wp6_2_demo_tests.mjs', 'WP6_2_EVIDENCE_DIR'],
])('%s report retention', (_name, runner, artifactVariable) => {
  it('writes an empty Cucumber report before configuration can fail', () => {
    const directory = mkdtempSync(path.join(os.tmpdir(), 'phase1-bdd-report-'));
    try {
      const env = { ...process.env, DATA_MODE: 'test', [artifactVariable]: directory };
      for (const variable of databaseVariables) delete env[variable];

      const result = spawnSync(process.execPath, [path.join(root, runner)], {
        cwd: root,
        encoding: 'utf8',
        env,
        windowsHide: true,
      });

      expect(result.status).not.toBe(0);
      expect(JSON.parse(readFileSync(path.join(directory, 'cucumber-report.json'), 'utf8'))).toEqual([]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
