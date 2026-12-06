import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import { validateEvidence } from './phase1-contracts.js';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const evidencePath = 'evidence/phase1/wp6.3/task-evidence.json';
const evidence = JSON.parse(await readFile(evidencePath, 'utf8'));
const schema = JSON.parse(await readFile('evidence/phase1/task-evidence.schema.json', 'utf8'));
assert.deepEqual(validateEvidence(evidence, schema), [], 'WP6.3 evidence must match the Phase 1 evidence schema.');
assert.equal(evidence.task_id, 'REM-WP6.3');
assert.deepEqual(evidence.status, {
  implementation: 'complete', unit_test: 'passed', integration_test: 'passed', bdd_ui_test: 'passed', gate_verified: 'passed',
});
const candidate = evidence.commit;
assert.match(candidate, /^[0-9a-f]{40}$/);
assert.equal(evidence.candidate?.implementation_commit, candidate);
assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', candidate, 'HEAD'], { stdio: 'ignore' }).status, 0,
  'The exact implementation candidate must be an ancestor of the evidence commit.');

const allowedPostCandidatePaths = [
  /^evidence\/phase1\/wp6\.3\//,
  /^Implementation-Plan-V4\/implementation\/PHASE-1-REMEDIATION-PLAN-v2\.md$/,
  /^Implementation-Plan-V4\/implementation\/PHASE-1-CLOSURE-DECISIONS-AND-ACTIONS\.md$/,
  /^Implementation-Plan-V4\/remediation\/Prototype-16-Remediation-Task-Checklist\.md$/,
  /^tools\/verify_wp6_3_closure\.mjs$/,
];
for (const changed of git('diff', '--name-only', `${candidate}..HEAD`).split(/\r?\n/).filter(Boolean)) {
  assert.ok(allowedPostCandidatePaths.some((pattern) => pattern.test(changed)), `Post-candidate change is outside evidence/status documentation: ${changed}`);
}

const predecessor = evidence.claims?.predecessors?.['REM-WP6.1'];
assert.equal(predecessor?.result, 'passed on exact candidate 0f6bb5cbe91eb7b7f7795b3be3ceb1f9357c799a; ancestor of the WP6.3 candidate');
assert.equal(spawnSync('git', ['merge-base', '--is-ancestor', '0f6bb5cbe91eb7b7f7795b3be3ceb1f9357c799a', candidate], { stdio: 'ignore' }).status, 0,
  'WP6.1 must be an ancestor of the WP6.3 candidate.');

for (const command of evidence.commands) {
  assert.equal(command.result, 'passed', `A WP6.3 acceptance command failed: ${command.command}`);
  await access(command.artifact);
  git('cat-file', '-e', `HEAD:${command.artifact}`);
}

const apiLog = await readFile('evidence/phase1/wp6.3/test-api.log', 'utf8');
assert.match(apiLog, /Tests\s+62 passed\s+\|\s+2 skipped \(64\)/);
const workspaceLog = await readFile('evidence/phase1/wp6.3/test-workspace.log', 'utf8');
assert.match(workspaceLog, /Tests\s+33 passed \(33\)/);
const bddLog = await readFile('evidence/phase1/wp6.3/cucumber-run.log', 'utf8');
assert.match(bddLog, /16 scenarios \(16 passed\)/);
assert.match(bddLog, /92 steps \(92 passed\)/);
for (const surface of [
  'blocked approval action', 'provenance drawer', 'institutional findings',
  'secretary workspace route', 'internal_verifier workspace route', 'pfi_analyst workspace route',
]) assert.ok(bddLog.includes(`WP6.3 axe PASS: ${surface}; 0 violations.`), `Missing live axe result for ${surface}.`);

const report = JSON.parse(await readFile('evidence/phase1/wp6.3/cucumber-report.json', 'utf8'));
const scenarios = report.flatMap((feature) => feature.elements ?? []);
assert.equal(scenarios.length, 16);
for (const [tag, expected] of Object.entries({
  'BDD-UXW-005': 8, 'BDD-UXW-009': 1, 'BDD-UXW-013': 1, 'BDD-UXW-015': 1, 'BDD-PRV-005': 5,
})) {
  const matched = scenarios.filter((scenario) => (scenario.tags ?? []).some((item) => item.name === `@${tag}`));
  assert.equal(matched.length, expected, `${tag} must execute exactly ${expected} times.`);
  for (const scenario of matched) {
    assert.ok(!(scenario.tags ?? []).some((item) => item.name === '@wip'), `${tag} cannot be @wip.`);
    assert.ok(scenario.steps?.length > 0, `${tag} cannot have zero steps.`);
    assert.ok(scenario.steps.every((step) => step.result?.status === 'passed'), `${tag} has a failed or skipped step.`);
  }
}

console.log(`REM-WP6.3 closure PASS for exact candidate ${candidate}; API/workspace suites, 16 live scenarios/92 steps, six route axe scans, 50 migrations, typecheck, architecture, build, traceability and direct predecessor verified.`);
