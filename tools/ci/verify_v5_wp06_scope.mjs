import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

const root = process.cwd();
const qaRoot = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa';
const readJson = (relativePath) => JSON.parse(readFileSync(path.join(root, relativePath), 'utf8'));
const scope = readJson(`${qaRoot}/wp-v5-06-scope-reconciliation.json`);
const inventory = readJson(`${qaRoot}/v5-acceptance-inventory.json`);
const map = readJson(`${qaRoot}/v5-step-definition-map.json`);
validateV5AcceptanceInventory(inventory, root);

const expectedPrimary = ['AT-013', 'AT-048', 'AT-051', 'AT-052', 'AT-053', 'AT-072', 'AT-073', 'AT-076', 'AT-077'];
assert.equal(scope.work_package, 'WP-V5-06');
assert.equal(scope.status, 'RECONCILED_FOR_TEST_FIRST_START');
assert.deepEqual([...scope.primary_scenario_ids].sort(), [...expectedPrimary].sort());
assert.equal(scope.primary_scenario_ids.length, new Set(scope.primary_scenario_ids).size);
assert.equal(scope.ownership_resolution.primary_inventory_scenario_count, expectedPrimary.length);
assert.equal(scope.ownership_resolution.card_references_accounted, 15);

const byId = new Map(inventory.scenarios.map((scenario) => [scenario.scenario_id, scenario]));
for (const id of expectedPrimary) {
  const scenario = byId.get(id);
  assert.ok(scenario, `${id} is missing from active inventory.`);
  assert.equal(scenario.work_package, 'WP-V5-06', `${id} primary owner changed.`);
  assert.equal(map.implementation_states[id], scenario.implementation_state, `${id} implementation state disagrees with step map.`);
  assert.deepEqual(map.scenarios[id], scenario.step_definition_paths, `${id} step map disagrees with inventory.`);
}

const supporting = new Map(scope.supporting_scenarios.map((scenario) => [scenario.scenario_id, scenario]));
assert.deepEqual([...supporting.keys()].sort(), ['AT-009', 'AT-012', 'AT-033', 'AT-047', 'AT-074'].sort());
for (const [id, support] of supporting) {
  const scenario = byId.get(id);
  assert.ok(scenario, `${id} supporting scenario is missing from inventory.`);
  assert.equal(scenario.work_package, support.work_package, `${id} support WP disagrees with inventory.`);
  assert.equal(scenario.owning_qa_card, support.owning_qa_card, `${id} support QA card disagrees with inventory.`);
  assert.equal(scenario.primary_requirement_id, support.primary_requirement_id, `${id} support requirement disagrees with inventory.`);
  assert.notEqual(scenario.work_package, 'WP-V5-06', `${id} cannot be both WP06 primary and support.`);
}

assert.deepEqual(scope.composite_scenarios.map((item) => item.scenario_id), ['AT-061']);
assert.equal(byId.get('AT-061')?.work_package, 'WP-V5-02');
assert.equal(scope.carry_forward_disposition['AT-077'].status, 'IN_SCOPE');
assert.equal(scope.carry_forward_disposition['AT-089'].status, 'DEFERRED_OUT_OF_PILOT_SCOPE');
assert.equal(scope.carry_forward_disposition['AT-090'].status, 'DEFERRED_OUT_OF_PILOT_SCOPE');

const cardPath = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md';
const card = readFileSync(path.join(root, cardPath), 'utf8');
const coverage = card.match(/^## 4\. Acceptance coverage\s*([\s\S]*?)(?=^## 5\.)/m)?.[1] ?? '';
const cardIds = [...new Set([...coverage.matchAll(/\bAT-\d{3}\b/g)].map((match) => match[0]))].sort();
assert.deepEqual(cardIds, [...expectedPrimary, ...supporting.keys(), 'AT-061'].sort(), 'WP06 card acceptance references must reconcile exactly to primary, support, and composite scope.');

console.log('PASS WP-V5-06 scope: nine primary scenarios, five other-WP support references, AT-061 composite accounting, and AT-077/089/090 dispositions reconcile.');
