import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-03.json'), 'utf8'));
const reconciliation = JSON.parse(readFileSync(path.join(root, manifest.scope_reconciliation_path), 'utf8'));
const { selected, inventory } = validateV5WpStartManifest(manifest, { root });
const scenarioIds = ['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035'];
const requirementIds = ['FR-ACT-001', 'FR-ACT-002', 'FR-ACT-003', 'FR-SCP-001', 'FR-SCP-002', 'FR-SCP-003', 'FR-SCP-004', 'FR-SCP-005', 'FR-PRJ-006', 'FR-PRJ-007', 'FR-PRJ-009', 'FR-PRJ-010'];
assert.equal(manifest.work_package, 'WP-V5-03');
assert.ok(['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status));
assert.equal(manifest.implementation_status, 'IMPLEMENTED');
assert.deepEqual(manifest.primary_qa_cards, ['C03', 'C06']);
assert.deepEqual(selected.map((item) => item.scenario_id).sort(), scenarioIds.slice().sort());
assert.deepEqual(reconciliation.scenario_ids.slice().sort(), scenarioIds.slice().sort());
assert.deepEqual(reconciliation.primary_requirement_ids.slice().sort(), requirementIds.slice().sort());
assert.equal(manifest.expected_scenarios, 8);
assert.deepEqual(manifest.expected_red.scenario_ids, ['AT-010']);
assert.equal(manifest.test_boundary.route, 'POST /shared-allocations');
assert.equal(manifest.test_boundary.product_behavior_changed, false);
assert.ok(selected.find((item) => item.scenario_id === 'AT-010')?.test_readiness === 'EXECUTABLE');
assert.equal(selected.find((item) => item.scenario_id === 'AT-010')?.implementation_state, 'IMPLEMENTED');
const locallyImplemented = ['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035'];
assert.ok(selected.filter((item) => !locallyImplemented.includes(item.scenario_id)).every((item) => item.implementation_state === 'NOT_IMPLEMENTED'), 'Unimplemented WP-V5-03 scenarios must stay open.');
assert.ok(selected.filter((item) => locallyImplemented.includes(item.scenario_id)).every((item) => item.implementation_state === 'IMPLEMENTED' && item.test_readiness === 'EXECUTABLE'));
assert.ok(selected.filter((item) => !locallyImplemented.includes(item.scenario_id)).every((item) => item.test_readiness === 'NOT_EXECUTABLE'));
assert.ok(manifest.supporting_scenarios.every((item) => inventory.scenarios.find((scenario) => scenario.scenario_id === item.scenario_id)?.work_package === item.work_package));
assert.deepEqual(manifest.supporting_scenarios.map((item) => item.scenario_id).sort(), ['AT-004', 'AT-005', 'AT-008', 'AT-025', 'AT-057', 'AT-061', 'AT-062', 'AT-079'].sort());
assert.deepEqual(reconciliation.composite_slices.map((item) => item.scenario_id).sort(), ['AT-061', 'AT-079']);
assert.ok(reconciliation.dependencies.every((dependency) => dependency.status === 'ACCEPTED_FOR_DEVELOPMENT' || dependency.status === 'DEVELOPMENT_EXIT_ACCEPTED'));
const stepMap = JSON.parse(readFileSync(path.join(root, inventory.step_definition_map_path), 'utf8'));
assert.deepEqual(stepMap.scenarios['AT-010'], selected.find((item) => item.scenario_id === 'AT-010').step_definition_paths);
assert.equal(stepMap.implementation_states['AT-010'], 'IMPLEMENTED');
for (const item of selected.filter((scenario) => !locallyImplemented.includes(scenario.scenario_id))) {
  assert.deepEqual(stepMap.scenarios[item.scenario_id], []);
  assert.equal(stepMap.implementation_states[item.scenario_id], 'NOT_IMPLEMENTED');
}
const card = readFileSync(path.join(root, manifest.work_package_card_path), 'utf8');
const acceptance = card.match(/^## 4\. Acceptance coverage\s*([\s\S]*?)(?=^## 5\.)/m)?.[1] ?? '';
const cardIds = [...new Set([...acceptance.matchAll(/\bAT-\d{3}\b/g)].map((match) => match[0]))].sort();
assert.deepEqual(cardIds, [...scenarioIds, 'AT-004', 'AT-005', 'AT-008', 'AT-025', 'AT-057', 'AT-061', 'AT-062', 'AT-079'].sort());
for (const scenarioId of ['AT-009', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035']) {
  assert.deepEqual(stepMap.scenarios[scenarioId], selected.find((item) => item.scenario_id === scenarioId).step_definition_paths);
  assert.equal(stepMap.implementation_states[scenarioId], 'IMPLEMENTED');
}
assert.equal(reconciliation.status, 'DEVELOPMENT_EXIT_ACCEPTED');
assert.equal(reconciliation.product_behavior_changed, true);
assert.ok(reconciliation.scenario_reconciliation.every((item) => item.status === 'DEVELOPMENT_EXIT_ACCEPTED'), 'Every primary scenario disposition must reflect the accepted WP exit.');
assert.ok(reconciliation.composite_slices.every((item) => item.wp_v5_03_slice_status === 'DEVELOPMENT_EXIT_ACCEPTED'), 'WP-V5-03 slices of composite parents must reflect this WP exit while parent integration stays open.');
console.log('PASS WP-V5-03 scope: 12 primary requirements, AT-009/010/012/026/032/033/034/035 development exit accepted, zero primary scenarios still open, six predecessor supports and two composite slices.');
