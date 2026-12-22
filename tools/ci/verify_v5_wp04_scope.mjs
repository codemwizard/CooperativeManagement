import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-04.json'), 'utf8'));
const { selected, inventory } = validateV5WpStartManifest(manifest, { root });
const primary = ['AT-016', 'AT-017', 'AT-018', 'AT-020', 'AT-024', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040'];
const supporting = ['AT-014', 'AT-015', 'AT-064', 'AT-082'];
assert.equal(manifest.work_package, 'WP-V5-04');
assert.equal(manifest.status, 'EXPECTED_RED_ACCEPTED', 'Accepted expected-red evidence must be recorded before this check passes.');
assert.equal(manifest.implementation_status, 'NOT_STARTED');
assert.equal(manifest.test_boundary.scenario_id, 'AT-017');
assert.equal(manifest.test_boundary.product_behavior_changed, false);
assert.deepEqual(selected.map((item) => item.scenario_id).sort(), primary.slice().sort());
assert.equal(manifest.expected_scenarios, primary.length);
assert.deepEqual(manifest.supporting_scenarios.map((item) => item.scenario_id).sort(), supporting.slice().sort());
assert.ok(selected.every((item) => item.implementation_state === 'NOT_IMPLEMENTED'), 'Test support cannot be represented as product implementation.');
assert.equal(selected.find((item) => item.scenario_id === 'AT-017')?.test_readiness, 'EXECUTABLE', 'Only the expected-red scenario must be executable at start-gate stage.');
assert.ok(selected.filter((item) => item.scenario_id !== 'AT-017').every((item) => item.test_readiness === 'NOT_EXECUTABLE'), 'Unbound full-acceptance scenarios must remain visible.');
for (const item of manifest.supporting_scenarios) {
  const source = inventory.scenarios.find((scenario) => scenario.scenario_id === item.scenario_id);
  assert.ok(source, `${item.scenario_id} is absent from inventory.`);
  assert.equal(source.work_package, item.work_package, `${item.scenario_id} WP ownership mismatch.`);
  assert.equal(source.owning_qa_card, item.owning_qa_card, `${item.scenario_id} QA-card ownership mismatch.`);
  assert.equal(source.primary_requirement_id, item.primary_requirement_id, `${item.scenario_id} requirement mismatch.`);
}
const reconciliation = readFileSync(path.join(root, manifest.scope_reconciliation_path), 'utf8');
for (const id of [...primary, ...supporting]) assert.ok(reconciliation.includes(id), `Scope reconciliation omits ${id}.`);
const stepMap = JSON.parse(readFileSync(path.join(root, inventory.step_definition_map_path), 'utf8'));
for (const id of primary) {
  assert.equal(stepMap.implementation_states[id], 'NOT_IMPLEMENTED');
}
assert.deepEqual(stepMap.scenarios['AT-017'], selected.find((item) => item.scenario_id === 'AT-017').step_definition_paths);
assert.ok(selected.filter((item) => item.scenario_id !== 'AT-017').every((item) => stepMap.scenarios[item.scenario_id].length === 0));
console.log('PASS WP-V5-04 scope accounting: ten primary and four supporting scenarios reconcile; AT-017 has test-only expected-red bindings and nine acceptance scenarios remain unimplemented/unexecutable.');
