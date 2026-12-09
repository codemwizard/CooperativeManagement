import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { isPermittedPostCandidatePath } from '../../tools/phase1_evidence_scope.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (file: string) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const readText = (file: string) => readFileSync(path.join(root, file), 'utf8');
const packageJson = readJson('package.json');
const workflow = readText('.github/workflows/ci.yml');
const bddRunner = readText('tools/run_phase1_bdd.mjs');
const validate = async (...args: Parameters<typeof import('../../tools/phase1-contracts.js')['validatePhase1CommandContract']>) => {
  const module = await import('../../tools/phase1-contracts.js');
  return module.validatePhase1CommandContract(...args);
};
const validateWp17 = async (source: string) => {
  const module = await import('../../tools/phase1-contracts.js');
  return module.validateWp17CandidateVerifier(source);
};
const run = async (...args: Parameters<typeof import('../../tools/phase1-gate-runner.mjs')['runRequiredCommand']>) => {
  const module = await import('../../tools/phase1-gate-runner.mjs');
  return module.runRequiredCommand(...args);
};
const runGate = async (...args: Parameters<typeof import('../../tools/run_phase1_gate.mjs')['runPhase1Gate']>) => {
  const module = await import('../../tools/run_phase1_gate.mjs');
  return module.runPhase1Gate(...args);
};

describe('REM-WP7.1 gate command contract', () => {
  it('permits cross-task acceptance evidence while rejecting implementation changes after exact candidates', () => {
    expect(isPermittedPostCandidatePath('REM-WP1.6', 'evidence/phase1/wp6.1/task-evidence.json')).toBe(true);
    expect(isPermittedPostCandidatePath('REM-WP1.6', 'apps/api/src/routes/commands.ts')).toBe(false);
    expect(isPermittedPostCandidatePath('REM-WP1.7', 'evidence/phase1/wp6.1/local/2026-12-08/routes.log')).toBe(true);
    expect(isPermittedPostCandidatePath('REM-WP1.7', 'tools/verify_wp1_7_closure.mjs')).toBe(false);
    expect(isPermittedPostCandidatePath('REM-WP6.1', 'evidence/phase1/wp1.6/task-evidence.json')).toBe(true);
    expect(isPermittedPostCandidatePath('REM-WP6.1', 'evidence/phase1/wp1.7/task-evidence.json')).toBe(true);
    expect(isPermittedPostCandidatePath('REM-WP6.1', 'evidence/phase1/wp6.2/task-evidence.json')).toBe(false);
    expect(isPermittedPostCandidatePath('REM-WP6.1', 'apps/workspace/src/App.tsx')).toBe(false);
    for (const taskId of ['REM-WP1.6', 'REM-WP1.7', 'REM-WP6.1'] as const) {
      expect(isPermittedPostCandidatePath(taskId, 'evidence/phase1/wp7.2/README.md')).toBe(true);
      expect(isPermittedPostCandidatePath(taskId, 'evidence/phase1/wp7.2/task-evidence.json')).toBe(false);
    }
  });

  it('validates the Phase 1 BDD report against only Phase 1 manifest scenarios', () => {
    expect(bddRunner).toContain("const phase1Scenarios = manifest.scenarios.filter((scenario) => (scenario.phase ?? 1) === 1)");
    expect(bddRunner).toContain(": { ...manifest, scenarios: phase1Scenarios }");
  });

  it('accepts the repository scripts, workflow, and intended check targets', async () => {
    expect(await validate(packageJson, workflow, root)).toEqual([]);
  });

  it('requires WP1.6 closure evidence to validate every named BDD profile emitted by the runner', () => {
    const verifier = readText('tools/verify_wp1_6_closure.mjs');
    expect(verifier).toContain("['default', 'live_auth', 'live_workspace', 'live_telemetry', 'live_purge']");
    expect(verifier).toContain('Object.keys(summary.profile_exit_codes)');
    expect(verifier).toContain('Object.values(summary.profile_exit_codes).every((status) => status === 0)');
  });

  it('rejects an aggregate gate that omits the required database package suite', async () => {
    const runner = readText('tools/run_phase1_gate.mjs').replace("'test:db --workspace @symphony/db'", "'test:db --workspace @symphony/db OMITTED'");
    expect((await validate(packageJson, workflow, root, runner)).join('\n')).toMatch(/test:db|database/i);
  });

  it('rejects predecessor checks reordered within the aggregate', async () => {
    const runner = readText('tools/run_phase1_gate.mjs').replace(
      "'verify:phase1:predecessors', 'verify:wp1.7'",
      "'verify:wp1.7', 'verify:phase1:predecessors'",
    );
    expect((await validate(packageJson, workflow, root, runner)).join('\n')).toMatch(/order|predecessor/i);
  });

  it('rejects a V4 typecheck command that omits a workspace package', async () => {
    const fixture = structuredClone(packageJson);
    fixture.scripts['typecheck:v4'] = fixture.scripts['typecheck:v4'].replace('npm run typecheck --workspace @symphony/workspace', '');
    expect((await validate(fixture, workflow, root)).join('\n')).toMatch(/typecheck:v4 omits required workspace @symphony\/workspace/);
  });

  it('requires the direct database command to use the environment-loading workspace script', async () => {
    const fixture = structuredClone(packageJson);
    fixture.scripts['test:db'] = 'cd packages/db && npx vitest run';
    expect((await validate(fixture, workflow, root)).join('\n')).toMatch(/database suite|test:db/i);
  });

  it('requires the WP1.7 verifier to receive an exact SHA argument', async () => {
    const fixture = structuredClone(packageJson);
    fixture.scripts['verify:wp1.7'] = 'node tools/verify_wp1_7_closure.mjs';
    expect((await validate(fixture, workflow, root)).join('\n')).toMatch(/WP1\.7|candidate|SHA/i);
  });

  it('forwards explicit WP1.7 finalization mode while keeping ordinary verification read-only', () => {
    const wrapper = readText('tools/run_wp1_7_candidate_verifier.mjs');
    const verifier = readText('tools/verify_wp1_7_closure.mjs');
    expect(wrapper).toContain("['--preflight', '--finalize']");
    expect(wrapper).toContain('...modes');
    expect(verifier).toContain("preflight || finalize ? 'pending' : 'passed'");
    expect(verifier).toMatch(/console\.log\(`PREFLIGHT PASS/);
    expect(verifier.lastIndexOf('finalizeWp17Evidence({')).toBeGreaterThan(verifier.indexOf('assert.match(cucumberRaw'));
  });

  it('rejects WP1.7 evidence detached from the requested candidate SHA', async () => {
    const verifier = readText('tools/verify_wp1_7_closure.mjs').replace('assert.equal(record.commit, candidate);', '');
    expect((await validateWp17(verifier)).join('\n')).toMatch(/candidate SHA|record\.commit/i);
  });

  it('rejects WP1.7 evidence with missing or empty command output', async () => {
    const verifier = readText('tools/verify_wp1_7_closure.mjs').replace('await access(command.artifact);', '');
    expect((await validateWp17(verifier)).join('\n')).toMatch(/artifact|command output/i);
  });

  it('rejects WP1.7 evidence missing its required BDD scenario', async () => {
    const verifier = readText('tools/verify_wp1_7_closure.mjs').replace("['BDD-AUD-004']", '[]');
    expect((await validateWp17(verifier)).join('\n')).toMatch(/BDD|scenario/i);
  });

  it('rejects a WP1.7 finalizer that does not wait for successful exact-candidate checks', async () => {
    const verifier = readText('tools/verify_wp1_7_closure.mjs').replace('verificationPassed: true', 'verificationPassed: false');
    expect((await validateWp17(verifier)).join('\n')).toMatch(/finalize pending evidence only after exact-candidate validation succeeds/i);
  });

  it('requires all five current BDD profile results and the retained runner summary log', async () => {
    const verifier = readText('tools/verify_wp1_7_closure.mjs');
    expect(verifier).toMatch(/live_purge/);
    expect(verifier).toMatch(/profile_exit_codes/);
    expect(verifier).toMatch(/wp1\.7-bdd\.raw\.log/);
    expect(await validateWp17(verifier)).toEqual([]);
    const noProfiles = verifier.replace(/assert\.deepEqual\(Object\.keys\(summary\.profile_exit_codes\)[^;]+;/, '');
    expect((await validateWp17(noProfiles)).join('\n')).toMatch(/five named profile/i);
    const noRunnerLog = verifier.replace(/const runnerRaw = await readFile\([^;]+;/, '');
    expect((await validateWp17(noRunnerLog)).join('\n')).toMatch(/runner log/i);
  });

  it('requires mandatory CI gate execution and artifact retention on failure', async () => {
    const noGate = workflow.replace(/verify:phase1[^\n]*/g, '');
    expect((await validate(packageJson, noGate, root)).join('\n')).toMatch(/workflow|CI|gate/i);
  });

  it('requires full Git history for the integrated predecessor ancestry gate', async () => {
    const shallowIntegratedCheckout = workflow.replace(
      /  phase1-integrated:([\s\S]*?)      - uses: actions\/checkout@v4\r?\n        with:\r?\n          fetch-depth: 0/,
      '  phase1-integrated:$1      - uses: actions/checkout@v4',
    );
    expect((await validate(packageJson, shallowIntegratedCheckout, root)).join('\n')).toMatch(/full Git history|predecessor ancestry/i);
  });

  it('requires CI checks to run for codex feature-branch pushes', async () => {
    const noFeaturePush = workflow.replace(", 'codex/**'", '');
    expect((await validate(packageJson, noFeaturePush, root)).join('\n')).toMatch(/codex feature-branch/);
  });

  it('passes the SHA recorded by WP1.7 evidence and stops after a failed required child', async () => {
    const calls: string[][] = [];
    const candidateSha = 'a'.repeat(40);
    const run = async (_command: string, args: string[]) => {
      calls.push(args);
      if (calls.length === 1) throw new Error('required child failed');
      return { status: 0 };
    };
    await expect(runGate({ candidateSha, run })).rejects.toThrow(/required child failed/);
    expect(calls).toHaveLength(1);
    const completeCalls: string[][] = [];
    await runGate({ candidateSha, run: async (_command: string, args: string[]) => { completeCalls.push(args); return { status: 0 }; } });
    const wp17Evidence = readJson('evidence/phase1/wp1.7/task-evidence.json');
    expect(completeCalls).toContainEqual(['run', 'verify:wp1.7', '--', wp17Evidence.commit]);
    expect(completeCalls.at(-1)).toEqual(['run', 'test:e2e']);
  });

  it('refuses to start the aggregate without a full candidate SHA', async () => {
    let invoked = false;
    await expect(runGate({ candidateSha: 'abc', run: async () => { invoked = true; return { status: 0 }; } }))
      .rejects.toThrow(/full clean candidate commit/);
    expect(invoked).toBe(false);
  });

  it.each([
    ['nonzero exit', { status: 7, signal: null, error: undefined }, /7/],
    ['signal termination', { status: null, signal: 'SIGTERM', error: undefined }, /SIGTERM/],
    ['spawn error', { status: null, signal: null, error: new Error('spawn failed') }, /spawn failed/],
  ])('propagates child %s', async (_name, result, expected) => {
    const spawn = () => ({ ...result, pid: 42 });
    await expect(run('fake-command', [], { spawn })).rejects.toThrow(expected);
  });

  it('propagates a rejected asynchronous child process', async () => {
    const spawn = () => Promise.reject(new Error('async child rejected'));
    await expect(run('fake-command', [], { spawn })).rejects.toThrow(/async child rejected/);
  });

  it('does not route an absolute Node executable through a Windows shell', async () => {
    let options: Record<string, unknown> | undefined;
    const spawn = (...args: unknown[]) => {
      options = args[2] as Record<string, unknown>;
      return { status: 0 };
    };
    await run(process.execPath, ['tools/verify_wp1_7_closure.mjs', 'a'.repeat(40)], { spawn });
    expect(options?.shell).toBe(false);
  });

  it('uses the Windows shell for npm command shims', async () => {
    let options: Record<string, unknown> | undefined;
    const spawn = (...args: unknown[]) => {
      options = args[2] as Record<string, unknown>;
      return { status: 0 };
    };
    await run('npm', ['run', 'verify:phase1'], { spawn });
    expect(options?.shell).toBe(process.platform === 'win32');
  });

  it('rejects a missing executable instead of reporting a successful check', async () => {
    const spawn = () => ({ status: null, signal: null, error: Object.assign(new Error('not found'), { code: 'ENOENT' }), pid: undefined });
    await expect(run('missing-required-check', [], { spawn })).rejects.toThrow(/ENOENT|not found/i);
  });
});

describe('Phase 1 BDD profile composition', () => {
  it('includes report-retention regression coverage in the phase one contract suite', () => {
    expect(packageJson.scripts['test:phase1:contracts']).toContain('tests/tooling/phase1_bdd_report.test.ts');
  });

  it('routes implemented scenarios through their owning acceptance runners and merges their reports', () => {
    expect(bddRunner).toContain('BDD-UNI-001');
    expect(bddRunner).toContain('BDD-PRV-010');
    expect(bddRunner).toContain('BDD-PRV-011');
    expect(bddRunner).toContain('BDD-UXW-010');
    expect(bddRunner).toContain('BDD-UXW-005');
    expect(bddRunner).toContain('tools/run_wp6_2_demo_tests.mjs');
    expect(bddRunner).toContain('tools/run_wp6_3_bdd.mjs');
    expect(bddRunner).toContain('tools/run_wp4_3_purge_bdd.mjs');
    expect(bddRunner).toContain("runCucumber('wp25'");
    expect(bddRunner).toContain("runCucumber('default'");
    expect(bddRunner).toContain('wp25ReportPath');
    expect(bddRunner).toContain('wp35ReportPath');
    expect(bddRunner).toContain('wp62ReportPath');
    expect(bddRunner).toContain('wp63ReportPath');
  });

  it('keeps isolated owner-runner artifacts under the current aggregate run directory', () => {
    expect(readText('tools/run_wp6_2_demo_tests.mjs')).toContain('process.env.WP6_2_EVIDENCE_DIR');
    expect(readText('tools/run_wp6_3_bdd.mjs')).toContain('process.env.WP6_3_EVIDENCE_DIR');
  });

  it('provisions local OpenBao and test-only outbox-writer membership outside GitHub Actions', () => {
    const gateScript = readText('tools/run_phase1_gate.mjs');
    expect(gateScript).toContain('withLocalPhase1GateEnvironment');
    expect(gateScript).toContain("baseEnv.GITHUB_ACTIONS === 'true'");
    expect(gateScript).toContain('startTestOpenBao');
    expect(gateScript).toContain('GRANT symphony_outbox_writer TO');
    expect(gateScript).toContain('REVOKE symphony_outbox_writer FROM');
  });
});
