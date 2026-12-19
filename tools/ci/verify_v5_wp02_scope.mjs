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
  'FR-PRJ-001', 'FR-PRJ-002', 'FR-PRJ-003', 'FR-PRJ-004', 'FR-PRJ-005', 'FR-PRJ-006',
  'FR-PRJ-007', 'FR-PRJ-008', 'FR-PRJ-009', 'FR-PRJ-010', 'FR-PRJ-011', 'FR-PRJ-012',
];

assert.equal(manifest.work_package, 'WP-V5-02');
assert.deepEqual(manifest.primary_qa_cards, ['C01', 'C02', 'C05']);
assert.deepEqual(reconciliation.primary_requirement_ids.slice().sort(), expectedRequirements.slice().sort());
assert.deepEqual(reconciliation.scenario_ids.slice().sort(), selected.map((item) => item.scenario_id).sort());
assert.equal(reconciliation.scenario_count, 13);
assert.equal(manifest.expected_scenarios, 13);
assert.equal(manifest.implementation_status, 'NOT_STARTED');
assert.equal(reconciliation.boundary.product_behavior_changed, false);
assert.deepEqual(manifest.expected_red.scenario_ids, ['AT-078']);
assert.equal(manifest.test_boundary.path, 'apps/api/src/server.ts');
assert.equal(manifest.test_boundary.route, 'POST /sites');
assert.ok(selected.every((item) => item.implementation_state === 'NOT_IMPLEMENTED' && item.test_readiness === 'EXECUTABLE'));
assert.ok(reconciliation.dependencies.every((dependency) => dependency.status === 'ACCEPTED_FOR_DEVELOPMENT'));
assert.ok(reconciliation.scenario_reconciliation.every((item) => item.step_definition_paths.includes('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-02-geography.steps.ts')));

const card = readFileSync(path.join(root, manifest.work_package_card_path), 'utf8');
const acceptance = card.match(/^## 4\. Acceptance coverage\s*([\s\S]*?)(?=^## 5\.)/m)?.[1] ?? '';
const cardIds = [...new Set([...acceptance.matchAll(/\b(?:AT|NAT)-\d{3}\b/g)].map((match) => match[0]))].sort();
assert.deepEqual([...selected.map((item) => item.scenario_id), ...manifest.supporting_scenarios.map((item) => item.scenario_id)].sort(), cardIds);

const stepMap = JSON.parse(readFileSync(path.join(root, inventory.step_definition_map_path), 'utf8'));
for (const item of selected) {
  assert.deepEqual(stepMap.scenarios[item.scenario_id], item.step_definition_paths, `${item.scenario_id} step-map entry must match inventory.`);
  assert.equal(stepMap.implementation_states[item.scenario_id], 'NOT_IMPLEMENTED', `${item.scenario_id} must remain product-unimplemented.`);
}
console.log('PASS WP-V5-02 scope: 15 primary requirements, 13 executable test-only scenarios, 12 support scenarios, C01/C02/C05 ownership, accepted predecessors, and AT-078 expected-red boundary.');
