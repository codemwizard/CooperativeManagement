import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const workflow = readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const ciEvidenceSchema = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/task-evidence.schema.json'), 'utf8'));
const runGate = async (...args: Parameters<typeof import('../../tools/run_phase1_gate.mjs')['runPhase1Gate']>) => {
  const module = await import('../../tools/run_phase1_gate.mjs');
  return module.runPhase1Gate(...args);
};

describe('REM-WP7.2 integrated CI composition', () => {
  it('runs the complete gate in one clean, pinned, isolated CI job', () => {
    const job = workflow.match(/  phase1-integrated:[\s\S]*?(?=\n  [a-z0-9-]+:|\s*$)/)?.[0] ?? '';
    expect(job).toContain('actions/checkout@v4');
    expect(job).toMatch(/uses: actions\/checkout@v4\s+with:\s+fetch-depth: 0/);
    expect(job).toContain("node-version: '26.7.0'");
    expect(job).toContain('npm ci');
    expect(job).toContain('npm run db:test:start');
    expect(job).toContain("USE_CONFIGURED_TEST_OPENBAO: '1'");
    expect(job).toContain('PHASE1_CANDIDATE_SHA: ${{ github.sha }}');
    expect(job).toMatch(/npm run verify:phase1[^\n]*tee artifacts\/phase1-gate\.raw\.log/);
    expect(packageJson.scripts['verify:phase1']).toContain('tools/run_phase1_gate.mjs');
  });

  it('always retains the raw gate log and schema-valid task evidence, including on failure', () => {
    const job = workflow.match(/  phase1-integrated:[\s\S]*?(?=\n  [a-z0-9-]+:|\s*$)/)?.[0] ?? '';
    expect(job).toMatch(/if: always\(\)[\s\S]*?write_phase1_ci_evidence\.mjs/);
    expect(job).toMatch(/if: always\(\)[\s\S]*?verify_phase1_ci_evidence\.mjs/);
    expect(job).toMatch(/if: always\(\)[\s\S]*?actions\/upload-artifact@v4/);
    expect(job).toContain('artifacts/phase1-gate.raw.log');
    expect(job).toContain('artifacts/phase1-db-migrate.raw.log');
    expect(job).toContain('artifacts/phase1-ci-evidence.json');
    expect(ciEvidenceSchema.properties.task_id.pattern).toContain('REM-WP');
  });

  it('applies the candidate migrations to the fresh isolated DB before the aggregate gate', () => {
    const job = workflow.match(/  phase1-integrated:[\s\S]*?(?=\n  [a-z0-9-]+:|\s*$)/)?.[0] ?? '';
    const bootstrap = job.indexOf('node tools/bootstrap_wp1_5_database.mjs');
    const migrate = job.indexOf('npm run db:migrate:test');
    const gate = job.indexOf('npm run verify:phase1');
    expect(bootstrap).toBeGreaterThanOrEqual(0);
    expect(migrate).toBeGreaterThan(bootstrap);
    expect(gate).toBeGreaterThan(migrate);
    expect(job).toContain('artifacts/phase1-db-migrate.raw.log');
  });

  it('classifies service startup failures separately from gate failures', () => {
    const job = workflow.match(/  phase1-integrated:[\s\S]*?(?=\n  [a-z0-9-]+:|\s*$)/)?.[0] ?? '';
    expect(job).toMatch(/service health[\s\S]*?(?:unavailable|failure|failed)/i);
    expect(job).toContain('PHASE1_SERVICE_HEALTH');
  });

  it('passes WP1.7 its refreshed evidence SHA while keeping the full gate bound to the current candidate', async () => {
    const aggregateSha = 'a'.repeat(40);
    const wp17EvidenceSha = 'b'.repeat(40);
    const calls: string[][] = [];
    await runGate({
      candidateSha: aggregateSha,
      wp17CandidateSha: wp17EvidenceSha,
      run: async (_command: string, args: string[]) => { calls.push(args); return { status: 0 }; },
    });
    expect(calls).toContainEqual(['run', 'verify:wp1.7', '--', wp17EvidenceSha]);
    expect(calls).not.toContainEqual(['run', 'verify:wp1.7', '--', aggregateSha]);
  });

  it('allows the already-accepted WP7.1 hosted candidate only with its documented detached-CI provenance', async () => {
    const module = await import('../../tools/phase1-predecessor-policy.mjs');
    const wp71 = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/wp7.1/task-evidence.json'), 'utf8'));
    expect(module.allowsHostedCandidateWithoutLocalObject('REM-WP7.1', wp71)).toBe(true);
    expect(module.allowsHostedCandidateWithoutLocalObject('REM-WP6.3', wp71)).toBe(false);
    const unsupported = structuredClone(wp71);
    unsupported.commands = [];
    expect(module.allowsHostedCandidateWithoutLocalObject('REM-WP7.1', unsupported)).toBe(false);
  });

  it('selects the immutable WP2.2/WP5.3 closure proof cited by each task record', async () => {
    const module = await import('../../tools/phase1-predecessor-policy.mjs');
    const wp22 = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/wp2.2/task-evidence.json'), 'utf8'));
    const wp53 = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/wp5.3/task-evidence.json'), 'utf8'));
    expect(module.closureProofArtifact(wp22, 'verify_wp2_2_closure.mjs')).toBe('evidence/phase1/wp2.2/final-35dcd30.log');
    expect(module.closureProofArtifact(wp53, 'verify_wp5_3_closure.mjs')).toBe('evidence/phase1/wp5.3/closure-final.log');
    expect(module.closureProofArtifact(wp22, 'missing-verifier.mjs')).toBeUndefined();
  });

  it.each([
    ['success', 'healthy', 'success', 'success', 'passed', 'passed', 'passed'],
    ['failure', 'healthy', 'success', 'success', 'failed', 'passed', 'failed'],
    ['skipped', 'unavailable', 'skipped', 'skipped', 'blocked', 'blocked', 'blocked'],
    ['skipped', 'healthy', 'skipped', 'failure', 'blocked', 'failed', 'failed'],
    ['success', 'healthy', 'failure', 'success', 'passed', 'passed', 'failed'],
  ])('writes and validates %s CI evidence against REM-WP0.12', async (outcome, health, finalizer, migrationOutcome, expectedGateResult, expectedMigrationResult, expectedGateStatus) => {
    const relativeDirectory = `artifacts/wp7.2-evidence-test-${randomUUID()}`;
    const absoluteDirectory = path.join(root, relativeDirectory);
    mkdirSync(absoluteDirectory, { recursive: true });
    try {
      const { PHASE1_GATE_COMMANDS } = await import('../../tools/run_phase1_gate.mjs');
      const log = outcome === 'success'
        ? `${PHASE1_GATE_COMMANDS.map((command) => `> npm run ${command}`).join('\n')}\nAll 35 mandatory Phase 1 BDD scenarios were executed and passed; 6 approved later-phase scenarios remain in the global inventory.\n`
        : '> npm run verify:phase0\nRequired child failed.\n';
      writeFileSync(path.join(absoluteDirectory, 'phase1-gate.raw.log'), log, 'utf8');
      writeFileSync(path.join(absoluteDirectory, 'phase1-db-migrate.raw.log'), 'Schema: symphony\nNo new migrations to apply — database is up to date.\n', 'utf8');
      const env = {
        ...process.env,
        GITHUB_SHA: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
        DATA_MODE: 'test',
        PHASE1_GATE_OUTCOME: outcome,
        PHASE1_MIGRATION_OUTCOME: migrationOutcome,
        PHASE1_SERVICE_HEALTH: health,
        PHASE1_SERVICE_STEP_OUTCOME: 'success',
        PHASE1_ROLE_FINALIZER_OUTCOME: finalizer,
        PHASE1_TEST_ADMIN_DATABASE_URL: '',
        PHASE1_CI_ARTIFACT_DIR: relativeDirectory,
      };
      const writer = spawnSync(process.execPath, ['tools/write_phase1_ci_evidence.mjs'], { cwd: root, env, encoding: 'utf8' });
      expect(writer.status, writer.stderr).toBe(0);
      const verifier = spawnSync(process.execPath, ['tools/verify_phase1_ci_evidence.mjs'], { cwd: root, env, encoding: 'utf8' });
      expect(verifier.status, verifier.stderr).toBe(0);
      const record = JSON.parse(readFileSync(path.join(absoluteDirectory, 'phase1-ci-evidence.json'), 'utf8'));
      expect(record.task_id).toBe('REM-WP7.2');
      expect(record.commands.find((command: { command: string }) => command.command === 'npm run verify:phase1').result).toBe(expectedGateResult);
      expect(record.commands.find((command: { command: string }) => command.command === 'npm run db:migrate:test').result).toBe(expectedMigrationResult);
      expect(record.status.gate_verified).toBe(expectedGateStatus);
      expect(record.environment.database_role).toBe('not available');
    } finally {
      rmSync(absoluteDirectory, { recursive: true, force: true });
    }
  });
});
