import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const root = process.cwd();
const manifestPath = path.join(root, 'tools/ci/gate-manifests/v5-wp-02.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const reconciliation = JSON.parse(readFileSync(path.join(root, manifest.scope_reconciliation_path), 'utf8'));
const { selected, inventory } = validateV5WpStartManifest(manifest, { root });
const expectedRequirements = [
  'FR-GEO-001', 'FR-GEO-002', 'FR-GEO-003',
  'FR-PRJ-001', 'FR-PRJ-002', 'FR-PRJ-003', 'FR-PRJ-004', 'FR-PRJ-008',
];
const expectedPrimaryScenarios = ['AT-006', 'AT-007', 'AT-011', 'AT-030', 'AT-031', 'AT-059', 'AT-078'];
const movedScenarios = ['AT-010', 'AT-013', 'AT-063', 'AT-066'];

assert.equal(manifest.work_package, 'WP-V5-02');
assert.equal(manifest.start_gate_resolution?.status, 'RESOLVED_FOR_RECORDED_CANDIDATE');
assert.equal(manifest.start_gate_resolution?.candidate_sha, '25aa504fd4d6353db45e0c146bd1d62cc89b17be');
assert.equal(manifest.start_gate_resolution?.hosted_run_id, '50526759902');
assert.deepEqual(manifest.primary_qa_cards, ['C01', 'C02', 'C05']);
assert.deepEqual(reconciliation.primary_requirement_ids.slice().sort(), expectedRequirements.slice().sort());
assert.deepEqual(reconciliation.scenario_ids.slice().sort(), selected.map((item) => item.scenario_id).sort());
assert.equal(reconciliation.scenario_count, expectedPrimaryScenarios.length);
assert.equal(manifest.expected_scenarios, expectedPrimaryScenarios.length);
assert.deepEqual(selected.map((item) => item.scenario_id).sort(), expectedPrimaryScenarios.slice().sort());
assert.equal(manifest.implementation_status, 'IMPLEMENTED', 'WP-V5-02 development exit is accepted; preserve the accepted expected-red record as historical start-gate evidence.');
assert.equal(reconciliation.boundary.product_behavior_changed, false);
assert.deepEqual(manifest.expected_red.scenario_ids, ['AT-078']);
assert.equal(manifest.test_boundary.path, 'apps/api/src/server.ts');
assert.equal(manifest.test_boundary.route, 'POST /sites');
assert.ok(selected.every((item) => item.test_readiness === 'EXECUTABLE'));
assert.ok(selected.every((item) => item.implementation_state === 'IMPLEMENTED'), 'All seven WP-V5-02 primary scenarios must have executable behavior coverage before implementation acceptance can run.');
assert.ok(reconciliation.dependencies.every((dependency) => dependency.status === 'ACCEPTED_FOR_DEVELOPMENT'));
assert.ok(reconciliation.scenario_reconciliation.every((item) => item.step_definition_paths.includes('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-02-geography.steps.ts')));

const card = readFileSync(path.join(root, manifest.work_package_card_path), 'utf8');
const acceptance = card.match(/^## 4\. Acceptance coverage\s*([\s\S]*?)(?=^## 5\.)/m)?.[1] ?? '';
const primaryLine = acceptance.match(/^\*\*Primary WP-V5-02 acceptance:\*\*(.*)$/m)?.[1] ?? '';
const primaryCardIds = [...new Set([...primaryLine.matchAll(/\bAT-\d{3}\b/g)].map((match) => match[0]))].sort();
assert.deepEqual(primaryCardIds, expectedPrimaryScenarios.slice().sort());
assert.ok(movedScenarios.every((id) => !primaryCardIds.includes(id)), 'Moved scenarios cannot remain primary WP-V5-02 acceptance.');
assert.ok(acceptance.includes('AT-061') && acceptance.includes('AT-079'), 'Cross-WP parent scenarios and their slices must remain visible.');
const supportIds = [...new Set([...acceptance.matchAll(/\bAT-\d{3}\b/g)].map((match) => match[0]))];
assert.ok(manifest.supporting_scenarios.every((item) => supportIds.includes(item.scenario_id)), 'WP-V5-02 supporting scenario references must remain visible on the card.');

const stepMap = JSON.parse(readFileSync(path.join(root, inventory.step_definition_map_path), 'utf8'));
for (const item of selected) {
  assert.deepEqual(stepMap.scenarios[item.scenario_id], item.step_definition_paths, `${item.scenario_id} step-map entry must match inventory.`);
  assert.equal(stepMap.implementation_states[item.scenario_id], 'IMPLEMENTED', `${item.scenario_id} implementation state must match its real behavior bindings.`);
}
for (const id of movedScenarios) {
  const moved = inventory.scenarios.find((item) => item.scenario_id === id);
  assert.ok(moved && moved.work_package !== 'WP-V5-02', `${id} must be owned by its recommended later WP.`);
  assert.deepEqual(stepMap.scenarios[id], [], `${id} cannot inherit WP-V5-02 step definitions.`);
}
for (const id of manifest.composite_scenario_ids) {
  const composite = inventory.scenarios.find((item) => item.scenario_id === id);
  assert.equal(composite?.test_readiness, 'NOT_EXECUTABLE', `${id} parent acceptance cannot execute until its cross-WP slices are integrated.`);
  assert.deepEqual(stepMap.scenarios[id], [], `${id} parent acceptance must not be mapped to only the WP-V5-02 slice steps.`);
}
console.log('PASS WP-V5-02 scope: 8 primary requirements, 7 primary scenarios, cross-WP composites tracked by slice, four ATs routed to later WPs, C01/C02/C05 coordination, accepted predecessors, and AT-078 expected-red boundary.');
