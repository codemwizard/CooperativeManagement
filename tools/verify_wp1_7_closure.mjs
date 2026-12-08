import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { access, readFile, writeFile } from 'node:fs/promises';
import { finalizeWp17Evidence } from './wp1_7_evidence_finalizer.mjs';
import { isPermittedPostCandidatePath } from './phase1_evidence_scope.mjs';

const args = process.argv.slice(2);
const candidate = args.find((arg) => /^[0-9a-f]{40}$/i.test(arg));
const preflight = args.includes('--preflight');
const finalize = args.includes('--finalize');
assert.ok(!(preflight && finalize), 'WP1.7 verification modes --preflight and --finalize are mutually exclusive');
assert.ok(args.every((arg) => /^[0-9a-f]{40}$/i.test(arg) || ['--preflight', '--finalize'].includes(arg)), 'unsupported WP1.7 verifier argument');
assert.match(candidate ?? '', /^[0-9a-f]{40}$/i, 'usage: node tools/verify_wp1_7_closure.mjs <candidate-sha> [--preflight|--finalize]');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const head = git('rev-parse', 'HEAD');
assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', candidate, head], { stdio: 'ignore' }).status, 0,
  'WP1.7 implementation candidate must be an ancestor of evidence HEAD');
assert.equal(git('status', '--porcelain'), '', 'WP1.7 exact-candidate verification requires a clean worktree');
for (const changed of git('diff', '--name-only', `${candidate}..${head}`).split(/\r?\n/).filter(Boolean)) {
  assert.ok(isPermittedPostCandidatePath('REM-WP1.7', changed),
    `post-candidate change is outside the reopened authority/acceptance evidence set: ${changed}`);
}

const recordPath = 'evidence/phase1/wp1.7/task-evidence.json';
let record = JSON.parse(await readFile(recordPath, 'utf8'));
assert.equal(record.task_id, 'REM-WP1.7');
assert.equal(record.commit, candidate);
assert.equal(record.status.implementation, 'complete');
assert.equal(record.status.integration_test, 'passed');
assert.equal(record.status.bdd_ui_test, 'passed');
assert.equal(record.status.gate_verified, preflight || finalize ? 'pending' : 'passed');
assert.match(record.environment?.npm ?? '', /12\.2\.0/);
assert.match(record.environment?.postgres ?? '', /PostgreSQL 18/i);
assert.equal(record.environment?.data_mode, 'test');
assert.deepEqual(record.unresolved_decisions, []);

const graph = JSON.parse(await readFile('evidence/phase1/task-dependencies.yml', 'utf8'));
for (const predecessor of graph.tasks['REM-WP1.7'].depends_on) {
  const match = /^REM-WP(\d+(?:\.\d+)?)$/.exec(predecessor);
  assert.ok(match, `unsupported WP1.7 predecessor ${predecessor}`);
  const evidence = JSON.parse(await readFile(`evidence/phase1/wp${match[1]}/task-evidence.json`, 'utf8'));
  assert.ok(evidence, `${predecessor} evidence is missing`);
  assert.equal(evidence.status.implementation, 'complete');
  for (const key of ['unit_test', 'integration_test', 'bdd_ui_test', 'gate_verified']) {
    assert.ok(['passed', 'not_applicable'].includes(evidence.status[key]), `${predecessor} ${key} is not passing`);
  }
  const sha = evidence.commit ?? evidence.candidate?.implementation_commit;
  assert.match(sha ?? '', /^[0-9a-f]{40}$/i, `${predecessor} candidate SHA is missing`);
  assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', sha, candidate], { stdio: 'ignore' }).status, 0,
    `${predecessor} candidate must be an ancestor of WP1.7`);
}

for (const path of [
  'apps/api/src/reconciliation-access.ts',
  'apps/api/src/routes/commands.ts',
  'migrations/0035_reconciliation_takeover_assignments.sql',
  'packages/db/src/repositories/postgres-capacity-delegation-policy-store.ts',
]) git('cat-file', '-e', `${candidate}:${path}`);

for (const command of record.commands ?? []) {
  assert.equal(command.result, 'passed', `non-passing WP1.7 evidence command: ${command.command}`);
  assert.ok(command.artifact, `WP1.7 command has no retained artifact: ${command.command}`);
  await access(command.artifact);
  git('cat-file', '-e', `${head}:${command.artifact}`);
}

const bdd = record.commands.find((entry) => entry.command.includes('--work-package REM-WP1.7'));
assert.ok(bdd, 'mapped BDD-AUD-004 live evidence is missing');
const summary = JSON.parse(await readFile(bdd.artifact, 'utf8'));
assert.equal(summary.candidate, candidate);
assert.equal(summary.work_package, 'REM-WP1.7');
assert.equal(summary.worktree_clean, true);
assert.equal(summary.passed, true);
assert.deepEqual(summary.selected_scenario_ids, ['BDD-AUD-004']);
assert.deepEqual(Object.keys(summary.profile_exit_codes), ['default', 'live_auth', 'live_workspace', 'live_telemetry', 'live_purge']);
assert.deepEqual(Object.values(summary.profile_exit_codes), [0, 0, 0, 0, 0]);
const runDir = bdd.artifact.slice(0, bdd.artifact.lastIndexOf('/'));
const cucumberRaw = await readFile(`${runDir}/cucumber-default.stdout.log`, 'utf8');
const runnerRaw = await readFile(`${runDir}/wp1.7-bdd.raw.log`, 'utf8');
assert.match(runnerRaw, /All 1 selected REM-WP1\.7 scenarios were executed and passed\./);
assert.match(cucumberRaw, /1 scenario \(1 passed\)[\s\S]*16 steps \(16 passed\)/);
const redException = record.commands.find((entry) => entry.command.includes('owner-approved AUD-004 red-run deviation'));
assert.ok(redException, 'owner-approved red-run deviation must be recorded');
assert.equal(redException.result, 'passed');
const redExceptionText = await readFile(redException.artifact, 'utf8');
assert.match(redExceptionText, /owner-approved deviation/i);
assert.match(redExceptionText, /historical red run.*earlier AUD-004 wording/i);

const proofLines = [
  `PASS REM-WP1.7 exact candidate ${candidate}; evidence HEAD ${head}.`,
  'PASS mapped BDD-AUD-004 real API/PostgreSQL path, five profile results, source ancestry and approved red-run deviation record.',
];

if (preflight) {
  console.log(`PREFLIGHT PASS ${proofLines[0].slice('PASS '.length)}`);
  console.log(proofLines[1]);
  console.log('WP1.7 gate remains pending until final exact-candidate verification.');
} else if (finalize) {
  const preflightEntry = record.commands.find((entry) => entry.command?.includes(candidate) && entry.command?.includes('--preflight'));
  assert.ok(preflightEntry?.result === 'passed' && preflightEntry.artifact, 'WP1.7 finalization requires a retained passing preflight');
  const preflightProof = await readFile(preflightEntry.artifact, 'utf8');
  assert.match(preflightProof, new RegExp(`PREFLIGHT PASS REM-WP1\\.7 exact candidate ${candidate}; evidence HEAD [0-9a-f]{40}\\.`));

  const finalArtifact = bdd.artifact.replace(/\/bdd\/validator-summary\.json$/, '/final-verifier.log');
  const finalized = finalizeWp17Evidence({
    record,
    candidate,
    evidenceHead: head,
    finalArtifact,
    verificationPassed: true,
  });
  await writeFile(finalArtifact, finalized.proof, 'utf8');
  await writeFile(recordPath, `${JSON.stringify(finalized.record, null, 2)}\n`, 'utf8');
  record = finalized.record;
  process.stdout.write(finalized.proof);
} else {
  const finalEntry = record.commands.find((entry) => entry.command?.includes(candidate) && entry.command?.includes('--finalize'));
  assert.ok(finalEntry?.result === 'passed' && finalEntry.artifact, 'WP1.7 passed evidence must retain the finalizer proof');
  const finalProof = await readFile(finalEntry.artifact, 'utf8');
  assert.match(finalProof, new RegExp(`PASS REM-WP1\\.7 exact candidate ${candidate}; evidence HEAD [0-9a-f]{40}\\.`));
  console.log(proofLines.join('\n'));
}
