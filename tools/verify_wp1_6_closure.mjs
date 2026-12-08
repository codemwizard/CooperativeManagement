import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const candidateArg = process.argv.find((arg) => /^[0-9a-f]{40}$/i.test(arg));
const preflight = process.argv.includes('--preflight');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const candidate = candidateArg ?? JSON.parse(await readFile('evidence/phase1/wp1.6/task-evidence.json', 'utf8')).commit;
assert.match(candidate ?? '', /^[0-9a-f]{40}$/i, 'usage: npm run verify:wp1.6 -- <candidate-sha> [--preflight]');
const head = git('rev-parse', 'HEAD');
assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', candidate, head], { stdio: 'ignore' }).status, 0,
  'WP1.6 implementation candidate must be an ancestor of the evidence HEAD');
assert.equal(git('status', '--porcelain'), '', 'WP1.6 exact-candidate verification requires a clean worktree');
const evidenceRoots = ['wp1.5', 'wp1.6', 'wp1.7', 'wp2.1', 'wp2.2', 'wp2.3', 'wp2.4', 'wp2.6'];
for (const changed of git('diff', '--name-only', `${candidate}..${head}`).split(/\r?\n/).filter(Boolean)) {
  assert.ok(evidenceRoots.some((root) => changed.startsWith(`evidence/phase1/${root}/`))
    || changed === 'tools/verify_wp1_6_closure.mjs',
    `post-candidate change is outside the mapped predecessor/evidence set: ${changed}`);
}

const evidencePath = 'evidence/phase1/wp1.6/task-evidence.json';
const record = JSON.parse(await readFile(evidencePath, 'utf8'));
assert.equal(record.task_id, 'REM-WP1.6');
assert.equal(record.commit, candidate, 'WP1.6 evidence must bind to the exact implementation candidate');
assert.equal(record.status.implementation, 'complete');
assert.equal(record.status.unit_test, 'passed');
assert.equal(record.status.integration_test, 'passed');
assert.equal(record.status.bdd_ui_test, 'passed');
assert.equal(record.status.gate_verified, preflight ? 'pending' : 'passed');
assert.match(record.environment?.npm ?? '', /12\.2\.0/);
assert.match(record.environment?.postgres ?? '', /PostgreSQL 18/i);
assert.equal(record.environment?.data_mode, 'test');
assert.deepEqual(record.unresolved_decisions, []);

const sourceFiles = [
  'features/09_commands_audit_and_integrity.feature',
  'evidence/phase1/bdd-scenarios.json',
  'evidence/phase1/bdd-work-package-map.json',
  'tools/wp16-command-live-steps.ts',
  'apps/api/src/reconciliation-access.ts',
  'migrations/0035_reconciliation_takeover_assignments.sql',
  'packages/db/src/repositories/postgres-authority-scope-locks.ts',
  'packages/db/src/repositories/postgres-capacity-delegation-policy-store.ts',
];
for (const file of sourceFiles) git('cat-file', '-e', `${candidate}:${file}`);
const feature = await readFile('features/09_commands_audit_and_integrity.feature', 'utf8');
const featureLines = feature.split(/\r?\n/);
const aud004Start = featureLines.findIndex((line) => /^\s*@[^\n]*@BDD-AUD-004\b/.test(line));
const aud004EndOffset = aud004Start < 0
  ? -1
  : featureLines.slice(aud004Start + 1).findIndex((line) => /^\s*@[A-Za-z]/.test(line));
const aud004 = aud004Start < 0
  ? undefined
  : featureLines.slice(aud004Start, aud004EndOffset < 0 ? undefined : aud004Start + 1 + aud004EndOffset).join('\n');
assert.ok(aud004, 'runnable feature must retain BDD-AUD-004');
assert.ok(!/^\s*@[^\n]*@wip\b/m.test(aud004), 'BDD-AUD-004 must not remain @wip');
assert.match(aud004, /SetReconciliationTakeover|reconciliation takeover/i);

const commandFor = (fragment) => {
  const command = record.commands.find((entry) => entry.command.includes(fragment));
  assert.ok(command, `WP1.6 command evidence is missing: ${fragment}`);
  assert.equal(command.result, 'passed', `WP1.6 command did not pass: ${command.command}`);
  return command;
};
for (const fragment of [
  'typecheck:v4', 'test:unit', 'test:db --workspace @symphony/db', 'test:api',
  'verify:phase1:contracts', 'verify:arch', 'verify:trace', 'verify:phase0',
  'verify:wp2.1:matrix', 'verify:wp1.6:dependencies',
]) {
  const command = commandFor(fragment);
  await access(command.artifact);
  git('cat-file', '-e', `${head}:${command.artifact}`);
}

const bdd = [
  { selector: 'REM-WP1', ids: ['BDD-AUD-001', 'BDD-AUD-002', 'BDD-AUD-003', 'BDD-AUD-004', 'BDD-AUD-005', 'BDD-AUD-006', 'BDD-AUD-010', 'BDD-AUD-015'], summary: /8 scenarios \(8 passed\)[\s\S]*67 steps \(67 passed\)/ },
  { selector: 'REM-WP1.6', ids: ['BDD-AUD-002', 'BDD-AUD-003', 'BDD-AUD-005', 'BDD-AUD-008', 'BDD-AUD-009', 'BDD-AUD-014'], summary: /8 scenarios \(8 passed\)[\s\S]*69 steps \(69 passed\)/ },
  { selector: 'REM-WP1.7', ids: ['BDD-AUD-004'], summary: /1 scenario \(1 passed\)[\s\S]*16 steps \(16 passed\)/ },
];
for (const run of bdd) {
  const command = commandFor(`--work-package ${run.selector}`);
  const summary = JSON.parse(await readFile(command.artifact, 'utf8'));
  assert.equal(summary.candidate, candidate, `${run.selector} report is not bound to the implementation candidate`);
  assert.equal(summary.work_package, run.selector);
  assert.equal(summary.worktree_clean, true, `${run.selector} did not start from a clean candidate`);
  assert.equal(summary.passed, true, `${run.selector} validator did not pass`);
  assert.equal(summary.exit_code, 0);
  assert.deepEqual(summary.selected_scenario_ids, run.ids);
  assert.deepEqual(Object.keys(summary.profile_exit_codes), ['default', 'live_auth', 'live_workspace', 'live_telemetry', 'live_purge']);
  assert.ok(Object.values(summary.profile_exit_codes).every((status) => status === 0),
    `${run.selector} has a failing BDD profile`);
  const rawOutput = await readFile(path.join(path.dirname(command.artifact), 'cucumber-default.stdout.log'), 'utf8');
  assert.match(rawOutput, run.summary, `${run.selector} Cucumber counts differ from the mandatory acceptance set`);
  git('cat-file', '-e', `${head}:${path.join(path.dirname(command.artifact), 'run-metadata.json').replaceAll('\\', '/')}`);
  git('cat-file', '-e', `${head}:${path.join(path.dirname(command.artifact), 'default-cucumber.json').replaceAll('\\', '/')}`);
}

const redRoot = 'evidence/phase1/wp1.6/red-run/2026-11-22';
const redLogPath = `${redRoot}/aud004-pre-implementation.raw.log`;
const redJsonPath = `${redRoot}/aud004-pre-implementation.cucumber.json`;
const redLog = await readFile(redLogPath, 'utf8');
const redJson = JSON.parse(await readFile(redJsonPath, 'utf8'));
assert.match(redLog, /UUUUU/);
const redScenario = redJson[0]?.elements?.find((element) => element.tags?.some((tag) => tag.name === '@BDD-AUD-004'));
assert.ok(redScenario, 'pre-implementation raw Cucumber report does not include BDD-AUD-004');
assert.ok(redScenario.tags.some((tag) => tag.name === '@wip'));
assert.equal(redScenario.steps.filter((step) => step.result?.status === 'undefined').length, 5);
assert.match(redScenario.name, /stale expected version/i);
const hash = async (file) => createHash('sha256').update(await readFile(file)).digest('hex');
const redReadme = await readFile(`${redRoot}/README.md`, 'utf8');
assert.ok(redReadme.includes(await hash(redLogPath)), 'red-run log SHA-256 is not recorded');
assert.ok(redReadme.includes(await hash(redJsonPath)), 'red-run JSON SHA-256 is not recorded');
const redDeviation = await readFile('evidence/phase1/wp1.6/deviations/AUD-004-red-run-deviation.md', 'utf8');
assert.match(redDeviation, /owner-approved deviation/i);
assert.match(redDeviation, /historical red run.*earlier AUD-004 wording/i);
assert.match(redDeviation, /current supported-command\/takeover scenario/);

const dependencyCheck = spawnSync(process.execPath, ['tools/verify_wp1_6_dependencies.mjs', `--candidate=${candidate}`], { encoding: 'utf8' });
assert.equal(dependencyCheck.status, 0, `WP1.6 dependency verifier failed:\n${dependencyCheck.stdout}\n${dependencyCheck.stderr}`);
const dependencyCommand = commandFor('verify:wp1.6:dependencies');
assert.match(await readFile(dependencyCommand.artifact, 'utf8'), /PASS REM-WP1\.6 predecessor gate/);

console.log(`${preflight ? 'PREFLIGHT PASS' : 'PASS'} REM-WP1.6 exact candidate ${candidate}; evidence HEAD ${head}.`);
console.log('PASS cumulative REM-WP1, mapped WP1.6 and WP1.7 live BDD acceptance, PostgreSQL/unit/API/contract/architecture checks, predecessor ancestry and retained pre-implementation red evidence.');
if (preflight) console.log('WP1.6 gate remains pending until final exact-candidate verification.');
