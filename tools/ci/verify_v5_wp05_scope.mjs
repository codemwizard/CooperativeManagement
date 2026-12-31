import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-05.json'), 'utf8'));
const reconciliationPath = path.join(root, manifest.scope_reconciliation_path);
const reconciliation = JSON.parse(readFileSync(reconciliationPath, 'utf8'));
const { selected, inventory } = validateV5WpStartManifest(manifest, { root });
const primary = ['AT-044', 'AT-045', 'AT-046', 'AT-067', 'AT-068', 'AT-069', 'AT-080'];
const supporting = ['AT-038', 'AT-049', 'AT-050', 'AT-056', 'AT-058'];
assert.equal(manifest.work_package, 'WP-V5-05');
assert.equal(manifest.status, 'EXPECTED_RED_ACCEPTED');
assert.equal(manifest.implementation_status, 'IMPLEMENTED');
assert.equal(manifest.primary_qa_card, 'G01');
assert.deepEqual(selected.map((item) => item.scenario_id).sort(), primary.slice().sort());
assert.deepEqual(manifest.supporting_scenarios.map((item) => item.scenario_id).sort(), supporting.slice().sort());
assert.deepEqual(reconciliation.primary_scenarios.slice().sort(), primary.slice().sort());
assert.equal(reconciliation.ownership_resolution.at_044_scenario_qa_card, 'B02');
assert.equal(reconciliation.ownership_resolution.wp_primary_qa_card, 'G01');
assert.deepEqual(manifest.expected_red.scenario_ids, ['AT-080']);
assert.equal(manifest.expected_red.accepted_evidence?.status, 'EXPECTED_RED');
assert.equal(manifest.expected_red.accepted_evidence?.base_sha, reconciliation.baseline_commit);
assert.equal(manifest.test_boundary.product_behavior_changed, false);
assert.deepEqual(selected.filter((item) => item.implementation_state === 'IMPLEMENTED').map((item) => item.scenario_id).sort(),
  primary.slice().sort(), 'WP-V5-05 implementation status must match the seven implemented runtime slices.');
assert.equal(selected.find((item) => item.scenario_id === 'AT-080')?.test_readiness, 'EXECUTABLE');
assert.ok(selected.every((item) => item.test_readiness === 'EXECUTABLE'), 'All implemented WP-V5-05 primary scenarios must remain executable.');
for (const id of primary) {
  assert.ok(reconciliation.primary_scenarios.includes(id), `${id} is missing from the WP05 scope reconciliation.`);
}
for (const support of manifest.supporting_scenarios) {
  const source = inventory.scenarios.find((item) => item.scenario_id === support.scenario_id);
  assert.equal(source?.work_package, support.work_package);
  assert.equal(source?.owning_qa_card, support.owning_qa_card);
  assert.equal(source?.primary_requirement_id, support.primary_requirement_id);
}
console.log('PASS WP-V5-05 scope: seven primary scenarios, five predecessor-owned support scenarios, AT-044 B02 provenance, and AT-080 test-only expected-red selection reconcile.');
