import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const evidence = JSON.parse(await readFile('evidence/phase1/wp6.2/task-evidence.json', 'utf8'));
const candidate = process.argv[2] ?? evidence.commit;
assert.match(candidate, /^[0-9a-f]{40}$/i, 'usage: node tools/verify_wp6_2_closure.mjs [candidate-sha]');
assert.equal(evidence.task_id, 'REM-WP6.2');
assert.equal(evidence.commit, candidate, 'WP6.2 record must bind to the supplied immutable candidate.');
assert.equal(evidence.candidate?.implementation_commit, candidate);
git('merge-base', '--is-ancestor', candidate, 'HEAD');
const expectedStatus = { implementation: 'complete', unit_test: 'passed', integration_test: 'passed', bdd_ui_test: 'passed', gate_verified: 'passed' };
for (const [key, value] of Object.entries(expectedStatus)) assert.equal(evidence.status?.[key], value, `WP6.2 ${key} is not passing.`);

const requiredPredecessors = new Map([
  ['REM-WP0.6', 'f1fa5f9413747c0ac3cbd73413179101d33f653e'],
  ['REM-WP2.2', '35dcd309e72e2a6c410745c6b77e33dfca6c676d'],
  ['REM-WP6.1', '0f6bb5cbe91eb7b7f7795b3be3ceb1f9357c799a'],
]);
for (const [taskId, sha] of requiredPredecessors) {
  const predecessor = evidence.predecessors?.find((item) => item.task_id === taskId);
  assert.equal(predecessor?.commit, sha, `${taskId} predecessor record is missing or stale.`);
  assert.equal(predecessor?.gate_verified, 'passed');
  assert.equal(predecessor?.ancestor, true);
  git('merge-base', '--is-ancestor', sha, candidate);
}

const permittedPostCandidatePaths = [
  /^evidence\/phase1\/wp6\.2\//,
  /^docs\/phase1\/DEMO_AUTHORIZATION_CONTRACT\.md$/,
  /^Implementation-Plan-V4\/remediation\/Prototype-16-Remediation-Task-Checklist\.md$/,
  /^Implementation-Plan-V4\/implementation\/PHASE-1-CLOSURE-DECISIONS-AND-ACTIONS\.md$/,
];
for (const changed of git('diff', '--name-only', `${candidate}..HEAD`).split(/\r?\n/).filter(Boolean)) {
  assert.ok(permittedPostCandidatePaths.some((pattern) => pattern.test(changed)), `Post-candidate change is outside evidence/status documentation: ${changed}`);
}

for (const command of evidence.commands ?? []) {
  assert.equal(command.result, 'passed', `A WP6.2 command is not passing: ${command.command}`);
  const artifact = command.artifact;
  assert.ok(typeof artifact === 'string' && artifact.length > 0, `Command has no retained artifact: ${command.command}`);
  await access(artifact);
  git('cat-file', '-e', `HEAD:${artifact}`);
}

const report = JSON.parse(await readFile('evidence/phase1/wp6.2/cucumber-report.json', 'utf8'));
const scenarios = report.flatMap((feature) => feature.elements ?? []);
for (const id of ['BDD-UXW-010', 'BDD-UXW-011']) {
  const matches = scenarios.filter((scenario) => (scenario.tags ?? []).some((tag) => tag.name === `@${id}`));
  assert.equal(matches.length, 1, `${id} must execute exactly once.`);
  for (const scenario of matches) {
    assert.ok(!(scenario.tags ?? []).some((tag) => tag.name === '@wip'), `${id} cannot run as @wip.`);
    assert.ok(scenario.steps?.length > 0, `${id} has no executed steps.`);
    assert.ok(scenario.steps.every((step) => step.result?.status === 'passed'), `${id} has a failing or skipped step.`);
  }
}

const apiLog = await readFile('evidence/phase1/wp6.2/test-api-wp6.2.log', 'utf8');
const workspaceLog = await readFile('evidence/phase1/wp6.2/test-workspace-wp6.2.log', 'utf8');
assert.match(apiLog, /Tests\s+13 passed \(13\)/, 'API/persisted-session database acceptance did not pass all tests.');
assert.match(workspaceLog, /Tests\s+6 passed \(6\)/, 'Workspace/client acceptance did not pass all tests.');
const bundle = JSON.parse(await readFile('evidence/phase1/wp6.2/production-bundle-check.json', 'utf8'));
assert.equal(bundle.status, 'passed');
assert.equal(bundle.build_profile, 'production');
assert.equal(bundle.raw_build_flag, true);
assert.deepEqual(bundle.forbidden_fingerprints, []);

console.log(`REM-WP6.2 closure PASS for exact candidate ${candidate}; 13 API tests, 6 workspace tests, 2 browser scenarios, production bundle exclusion, and all direct predecessors verified.`);
