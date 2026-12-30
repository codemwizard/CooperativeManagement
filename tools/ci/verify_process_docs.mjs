import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/V5/PROCESS_AND_CI_REMEDIATION_PLAN.md', 'utf8');
const governance = readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md', 'utf8');
const status = readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/V5/PROCESS_AND_CI_IMPLEMENTATION_STATUS.md', 'utf8');
const inventory = JSON.parse(readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json', 'utf8'));
const closeoutProcess = readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/V5/WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md', 'utf8');
for (const id of ['EN-CI-00', 'EN-CI-01', 'EN-CI-02', 'EN-CI-03', 'EN-CI-04', 'EN-CI-05A', 'EN-CI-05B', 'EN-CI-06', 'EN-CI-07']) {
  assert.ok(plan.includes(id), `Process plan is missing ${id}.`);
}
assert.match(plan, /tools\/ci\/phase-routing-manifest\.json/);
assert.match(plan, /tools\/ci\/active-phase\.json/);
for (const manifest of ['general-maintenance.json', 'phase0-shared.json', 'phase1-regression.json', 'phase1-closure.json', 'phase2-process.json', 'phase2-post-merge.json']) {
  assert.ok(plan.includes(manifest), `Process plan is missing implementation reference ${manifest}.`);
}
const regression = JSON.parse(readFileSync('tools/ci/gate-manifests/phase1-regression.json', 'utf8'));
const regressionCommands = regression.commands.map((entry) => entry.command);
assert.ok(regressionCommands.indexOf('npm run test:db:migrations') < regressionCommands.indexOf('npm run db:migrate:test'));
assert.ok(regressionCommands.indexOf('npm run db:migrate:test') < regressionCommands.indexOf('npm run test:db --workspace @symphony/db'));
assert.match(plan, /2 MiB aggregate limit per WP evidence directory/);
assert.match(plan, /512 KiB maximum/);
assert.match(governance, /Phase 2/i, 'Governance model must define the project phase boundary.');
assert.match(status, /hosted runs[\s\S]*?does not establish `V5-WP-START` readiness/i);
assert.match(status, /EN-CI-05B/);
assert.match(status, /WP-V5-02 \| \*\*DEVELOPMENT EXIT ACCEPTED\*\*/,
  'WP-V5-02 development exit is accepted and must not regress to a pending lifecycle state.');
assert.ok(inventory.scenarios.some((scenario) => scenario.work_package === 'WP-V5-02' && scenario.implementation_state === 'NOT_IMPLEMENTED'), 'Status must retain planned, non-implemented successor scenarios in the machine-readable inventory.');
assert.match(plan, /v5-acceptance-inventory.json/);
assert.match(plan, /v5-bdd-runner.mjs/);
assert.match(plan, /v5-evidence-policy.mjs/);
assert.match(plan, /DEFERRED_DECISION_AND_APPROVAL_TRACKER\.yaml/);
assert.match(plan, /decision-tracker-history\.jsonl/);
assert.match(plan, /v5-wp-00\.json/);
assert.match(plan, /WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS\.md/);
assert.match(closeoutProcess, /manifest\/exit-evidence-manifest\.json/);
assert.match(closeoutProcess, /review\/review-record\.md/);
assert.match(closeoutProcess, /candidate\/exit-decision\.md/);
assert.match(closeoutProcess, /exact candidate SHA/i);
assert.match(closeoutProcess, /owner-approved durable arrangement/i);
assert.match(closeoutProcess, /REOPENED_FOR_REMEDIATION \(Rnnn\)/);
assert.match(closeoutProcess, /evidence\/v5\/<wp-id>\/re-entry\/<rnnn>/);
assert.match(closeoutProcess, /tools\/ci\/re-entry-manifests/);
assert.match(closeoutProcess, /run:v5:reentry-expected-red/);
assert.match(closeoutProcess, /test:v5:reentry-bdd/);
assert.match(closeoutProcess, /prior exit stays accepted/i);
assert.match(closeoutProcess, /preserved_untracked_paths/);
assert.ok(readFileSync('SYMPHONY_V5-Implementation-Plan/Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.yaml', 'utf8').includes('source_register_sha256'));
const v5Root = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5';
assert.ok(readFileSync('tools/ci/gate-manifests/v5-wp-00.json', 'utf8').includes('AT-004'));
for (const file of [
  `${v5Root}/README.md`, `${v5Root}/IMPLEMENTATION_SEQUENCE.md`, `${v5Root}/WORK_PACKAGE_TEMPLATE.md`,
  ...Array.from({ length: 9 }, (_, index) => `${v5Root}/work-packages/${[
    'wp-v5-00-architecture-and-tenant-foundation.md',
    'wp-v5-01-person-membership-and-legal-form-identity.md',
    'wp-v5-02-sites-land-authority-and-project-geography.md',
    'wp-v5-03-assignment-contribution-scope-and-activity-attribution.md',
    'wp-v5-04-evidence-and-assurance.md',
    'wp-v5-05-governance-and-server-side-audio.md',
    'wp-v5-06-operations-finance-and-commercial-workflows.md',
    'wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md',
    'wp-v5-08-cross-cutting-hardening-and-nfr-acceptance.md',
  ][index]}`),
]) {
  assert.match(readFileSync(file, 'utf8'), /PROCESS_AND_CI_REMEDIATION_PLAN\.md/, `Missing process-governance link: ${file}`);
}
console.log('PASS process plan, governance model and implemented manifest paths are cross-referenced.');
