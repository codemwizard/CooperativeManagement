import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { runGateManifest, validateGateManifests } from '../../tools/ci/gate-runner.mjs';
import { withLocalTestMigrationMembership } from '../../tools/run_phase1_gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('CI gate manifest contracts', () => {
  it('validates all versioned gates and phase-aware active selection', () => {
    const manifests = validateGateManifests(root);
    expect(Object.keys(manifests).sort()).toEqual([
      'general-maintenance', 'phase0-shared', 'phase1-closure', 'phase1-regression', 'phase2-post-merge', 'phase2-process',
    ]);
    const active = JSON.parse(readFileSync(path.join(root, 'tools/ci/active-phase.json'), 'utf8'));
    expect(active.gate_manifest).toBe('gate-manifests/phase2-post-merge.json');
    expect(active.post_merge_gate).toBe(manifests['phase2-post-merge'].gate_id);
  });

  it('keeps Phase 1 exact-candidate closure verifiers out of later-phase regression', () => {
    const gates = validateGateManifests(root);
    const commands = gates['phase1-regression'].commands.map((entry) => entry.command).join('\n');
    for (const forbidden of ['verify:phase1', 'verify:wp1.7', 'verify:wp1.6', 'verify:wp6.1', 'verify:wp5.2', 'verify:wp5.3', 'verify:phase1:predecessors']) {
      expect(commands).not.toContain(forbidden);
    }
    expect(gates['phase1-closure'].commands.some((entry) => entry.command === 'npm run verify:phase1')).toBe(true);
  });

  it('migrates the isolated PostgreSQL service before restricted-role DB integration tests', () => {
    const commands = validateGateManifests(root)['phase1-regression'].commands.map((entry) => entry.command);
    const gate = validateGateManifests(root)['phase1-regression'];
    const migrationCommand = gate.commands.find((entry) => entry.command === 'npm run db:migrate:test');
    const migrate = commands.indexOf('npm run db:migrate:test');
    const integration = commands.indexOf('npm run test:db --workspace @symphony/db');
    expect(migrate).toBeGreaterThanOrEqual(0);
    expect(migrate).toBeLessThan(integration);
    expect(commands.slice(0, migrate)).toContain('npm run test:db:migrations');
    expect(migrationCommand?.environment_loading).toContain('MIGRATION_TEST_DATABASE_URL');
  });

  it('retains per-command PostgreSQL regression evidence from both phase-routed jobs', () => {
    const workflow = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
    expect(workflow).toMatch(/phase2-process:[\s\S]*?artifacts\/v5\/phase1\*\.\*/);
    expect(workflow).toMatch(/phase1-regression:[\s\S]*?artifacts\/v5\/phase1\*\.\*/);
  });

  it('routes protected-branch post-merge through the shared regressions with its declared CI services', () => {
    const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
    const workflow = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
    const postMerge = validateGateManifests(root)['phase2-post-merge'];
    expect(packageJson.scripts['verify:phase2:shared']).toBe('npm run verify:phase0 && npm run verify:phase1:regression');
    expect(postMerge.commands.map((entry) => entry.command)).toEqual(['npm run verify:phase2:shared']);
    expect(workflow).toMatch(/phase2-process:[\s\S]*?phase2-post-merge/);
    expect(workflow).toMatch(/PHASE_GATE:\s*\$\{\{ needs\.phase-routing\.outputs\.phase_gate \}\}/);
    expect(workflow).toMatch(/npm run verify:selected-phase-gate -- "\$PHASE_GATE"/);
  });

  it('runs commands in manifest order and propagates the first non-zero result', async () => {
    const manifest = {
      schema_version: 1, version: 'test', gate_id: 'test-gate', owner: 'test', approving_authority: 'test', scope: 'test',
      commands: ['first', 'second', 'third'].map((command) => ({
        command: `npm run ${command}`, purpose: command, scope: 'test', expected_result: 'exit 0',
        environment_loading: 'none', timeout_seconds: 10, raw_evidence: `artifacts/${command}.raw.log`,
        structured_evidence: `artifacts/${command}.json`, retention_class: 'candidate',
      })),
    };
    const observed: string[] = [];
    await expect(runGateManifest(manifest, { run: async (command) => {
      observed.push(command);
      return { status: command.endsWith('second') ? 7 : 0 };
    } })).rejects.toThrow(/second.*7|status 7/i);
    expect(observed).toEqual(['npm run first', 'npm run second']);
  });

  it('passes the declared environment to the command and writes raw plus structured evidence', async () => {
    const cwd = mkdtempSync(path.join(os.tmpdir(), 'ci-gate-evidence-'));
    const entry = {
      command: 'npm run example', purpose: 'evidence capture', scope: 'test', expected_result: 'exit 0',
      environment_loading: '.env.local then .env', timeout_seconds: 10,
      raw_evidence: 'artifacts/example.raw.log', structured_evidence: 'artifacts/example.json', retention_class: 'candidate',
    };
    try {
      await runGateManifest({ gate_id: 'test-gate', commands: [entry] }, {
        cwd, env: { CI: 'true', PRIVATE_CREDENTIAL: 'do-not-record' },
        run: async (_command: string, options: { entry: typeof entry; env: NodeJS.ProcessEnv }) => {
          expect(options.entry).toBe(entry);
          expect(options.env.PRIVATE_CREDENTIAL).toBe('do-not-record');
          return { status: 0, stdout: 'test passed do-not-record\n', stderr: '' };
        },
      });
      expect(readFileSync(path.join(cwd, entry.raw_evidence), 'utf8')).toBe('test passed [REDACTED]\n');
      const evidence = JSON.parse(readFileSync(path.join(cwd, entry.structured_evidence), 'utf8'));
      expect(evidence.exit_code).toBe(0);
      expect(evidence.environment_keys).toContain('CI');
      expect(JSON.stringify(evidence)).not.toContain('do-not-record');
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it('executes a real npm manifest command through the pinned npm CLI without a shell', async () => {
    const suffix = randomUUID();
    const entry = {
      command: 'npm run verify:ci-manifests', purpose: 'pinned npm execution contract', scope: 'test', expected_result: 'exit 0',
      environment_loading: 'none', timeout_seconds: 60,
      raw_evidence: `artifacts/v5/npm-runner-${suffix}.raw.log`, structured_evidence: `artifacts/v5/npm-runner-${suffix}.json`, retention_class: 'test',
    };
    try {
      await runGateManifest({ gate_id: 'npm-runner-test', commands: [entry] }, { cwd: root });
      expect(JSON.parse(readFileSync(path.join(root, entry.structured_evidence), 'utf8')).exit_code).toBe(0);
    } finally {
      rmSync(path.join(root, entry.raw_evidence), { force: true });
      rmSync(path.join(root, entry.structured_evidence), { force: true });
    }
  });

  it('closes the temporary role-admin connection before a long gate and reconnects to revoke even on failure', async () => {
    const events: string[] = [];
    let pools = 0;
    class FakePool {
      private readonly id = ++pools;
      async query(sql: string) {
        events.push(`${this.id}:${sql}`);
        if (sql.includes('SELECT rolsuper')) return { rows: [{ rolsuper: true }] };
        if (sql.includes('pg_has_role')) return { rows: [{ member: false }] };
        return { rows: [] };
      }
      async end() { events.push(`${this.id}:end`); }
    }
    const env = {
      PHASE1_TEST_ADMIN_DATABASE_URL: 'postgresql://admin:secret@127.0.0.1:5432/symphony_test',
      MIGRATION_TEST_DATABASE_URL: 'postgresql://migrator:secret@127.0.0.1:5432/symphony_test',
    };
    await expect(withLocalTestMigrationMembership(env, async () => {
      events.push('long-gate');
      throw new Error('gate failed');
    }, { Pool: FakePool as never })).rejects.toThrow('gate failed');
    expect(events.indexOf('1:end')).toBeLessThan(events.indexOf('long-gate'));
    const revokeIndex = events.findIndex((event) => event.startsWith('2:') && event.includes('REVOKE symphony_outbox_writer'));
    expect(events.indexOf('long-gate')).toBeLessThan(revokeIndex);
    expect(events).toContain('2:end');
  });

  it('binds workflow phase jobs to the classifier result and leaves historical closure conditional', () => {
    const workflow = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
    expect(workflow).toMatch(/phase-routing:/);
    expect(workflow).toMatch(/'feature\/\*\*'/);
    expect(workflow).toMatch(/'phase\*\/\*\*'/);
    expect(workflow).toMatch(/github\.head_ref/);
    expect(workflow).toMatch(/github\.ref_name/);
    expect(workflow).toMatch(/phase1-integrated:[\s\S]*?needs:\s*\[?phase-routing\]?/);
    expect(workflow).toMatch(/phase1-integrated:[\s\S]*?if:.*phase1-closure/);
    expect(workflow).toMatch(/phase2-process:[\s\S]*?if:.*phase2-process/);
    expect(workflow).toMatch(/selected-phase-gate:[\s\S]*?verify:selected-phase-gate/);
  });
});
