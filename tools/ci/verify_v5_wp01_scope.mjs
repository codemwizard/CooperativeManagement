import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';
import { buildV5CucumberArgs } from './v5-bdd-runner.mjs';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-01.json'), 'utf8'));
const reconciliation = JSON.parse(readFileSync(path.join(root, manifest.scope_reconciliation_path), 'utf8'));
const { selected, inventory } = validateV5WpStartManifest(manifest, { root });
const selectedIds = selected.map((item) => item.scenario_id).sort();
const scopeIds = reconciliation.scenario_ids.slice().sort();

assert.equal(manifest.work_package, 'WP-V5-01');
assert.deepEqual(manifest.primary_qa_cards, ['B01', 'B02', 'B03']);
assert.deepEqual(scopeIds, selectedIds, 'WP-V5-01 reconciliation and inventory must select the same primary scenarios.');
assert.equal(manifest.expected_scenarios, 21, 'WP-V5-01 must keep all 21 primary inventory scenarios in its acceptance scope.');
assert.deepEqual(manifest.expected_red.scenario_ids, ['AT-001'], 'WP-V5-01 start gate must target exactly AT-001 for expected-red.');
assert.equal(manifest.supporting_scenarios.length, 1);
assert.equal(manifest.supporting_scenarios[0].scenario_id, 'AT-044');
assert.equal(manifest.supporting_scenarios[0].work_package, 'WP-V5-05');
assert.equal(manifest.supporting_scenarios[0].owning_qa_card, 'B02');
assert.equal(reconciliation.boundary.product_behavior_changed, false);
assert.equal(manifest.implementation_status, 'IMPLEMENTED', 'WP-V5-01 implementation status must reflect its accepted exit.');
assert.ok(selected.every((item) => item.implementation_state === 'IMPLEMENTED'), 'WP-V5-01 primary scenarios must reflect their accepted implementation.');
assert.equal(reconciliation.boundary.current_product_state, 'NOT_IMPLEMENTED', 'The retained expected-red reconciliation must preserve its pre-implementation baseline.');
assert.ok(selected.every((item) => item.test_readiness === 'EXECUTABLE'), 'WP-V5-01 primary scenario tests must remain executable after implementation.');
assert.equal(manifest.test_boundary.route, 'POST /memberships');
assert.ok(reconciliation.test_layers.some((item) => item.includes('AT-001')));

const redSelection = buildV5CucumberArgs(inventory, 'WP-V5-01', 'artifacts/v5/bdd/WP-V5-01/cucumber-report.json', {
  expectedRed: true,
  scenarioIds: manifest.expected_red.scenario_ids,
});
assert.ok(redSelection.tag_expression.includes('@AT-001'));
assert.ok(!redSelection.tag_expression.includes('@AT-002'));
assert.deepEqual(redSelection.step_definition_paths, [
  'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-01-identity.steps.ts',
]);
assert.equal(selected.length, 21);
console.log(`PASS WP-V5-01 scope: ${selected.length} primary scenarios, B01/B02/B03 ownership, AT-044 retained as WP-V5-05 support, and AT-001 selected as the test-only red behavior.`);
