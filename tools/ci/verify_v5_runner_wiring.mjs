import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { buildV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';
import { buildV5CucumberArgs } from './v5-bdd-runner.mjs';
import { assessV5WpStartReadiness, validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const require = createRequire(import.meta.url);
const config = require('../../cucumber.v5.cjs').default;
const inventory = buildV5AcceptanceInventory();
assert.deepEqual(config.paths, [inventory.feature_glob], 'V5 Cucumber must use only its V5 feature glob.');
assert.ok(!config.paths.some((featurePath) => featurePath.startsWith('features/')), 'V5 Cucumber cannot include Phase 1 features.');
assert.ok(config.requireModule.includes('tsx'), 'V5 Cucumber must load TypeScript step definitions.');
const selection = buildV5CucumberArgs(inventory, 'WP-V5-00', 'artifacts/v5/wp-v5-00/cucumber-report.json');
const wp00ScenarioIds = inventory.scenarios.filter((scenario) => scenario.work_package === 'WP-V5-00').map((scenario) => scenario.scenario_id);
assert.ok(wp00ScenarioIds.length > 0, 'WP-V5-00 must have at least one inventory scenario.');
for (const scenarioId of wp00ScenarioIds) assert.ok(selection.tag_expression.includes(`@${scenarioId}`), `${scenarioId} must be selectable by the WP-V5-00 runner.`);
assert.ok(!selection.tag_expression.includes('@AT-001'), 'A WP runner must exclude scenarios owned by another WP.');
assert.ok(selection.args.includes('cucumber.v5.cjs'), 'Runner must point at V5-specific configuration.');
const source = readFileSync('tools/ci/v5-bdd-runner.mjs', 'utf8');
assert.match(source, /cucumber-report\.json|reportPath/, 'Runner must preserve a structured report path.');
const wp00Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-00.json', 'utf8'));
validateV5WpStartManifest(wp00Manifest, { root: process.cwd(), inventory });
const wp00Readiness = assessV5WpStartReadiness(wp00Manifest, { root: process.cwd(), inventory });
assert.ok(['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(wp00Manifest.status), 'WP-V5-00 must record either its pending expected-red gate or retained expected-red acceptance.');
assert.equal(wp00Readiness.blockers.some((blocker) => /executable step definitions/.test(blocker)), false, 'WP-V5-00 mandatory scenario step definitions must exist.');
const wp01Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-01.json', 'utf8'));
validateV5WpStartManifest(wp01Manifest, { root: process.cwd(), inventory });
const wp01RedSelection = buildV5CucumberArgs(inventory, 'WP-V5-01', 'artifacts/v5/wp-v5-01/cucumber-report.json', {
  expectedRed: true,
  scenarioIds: wp01Manifest.expected_red.scenario_ids,
});
assert.ok(wp01RedSelection.tag_expression.includes('@AT-001'), 'WP-V5-01 AT-001 must be selectable for the focused test-only red run.');
assert.ok(!wp01RedSelection.tag_expression.includes('@AT-002'), 'WP-V5-01 test-only red run must not execute unrelated acceptance scenarios.');
assert.ok(wp01RedSelection.step_definition_paths.includes('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-01-identity.steps.ts'), 'WP-V5-01 must load its executable API contract steps.');
assert.equal(inventory.scenarios.filter((scenario) => scenario.work_package === 'WP-V5-01').length, 21, 'WP-V5-01 green acceptance must retain its complete 21-scenario inventory.');
const wp02Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-02.json', 'utf8'));
validateV5WpStartManifest(wp02Manifest, { root: process.cwd(), inventory });
assert.equal(wp02Manifest.implementation_status, 'NOT_STARTED', 'WP-V5-02 test readiness cannot imply product behavior implementation.');
assert.deepEqual(wp02Manifest.expected_red.scenario_ids, ['AT-078'], 'WP-V5-02 start gate must target AT-078 for expected-red.');
assert.ok(inventory.scenarios.filter((scenario) => scenario.work_package === 'WP-V5-02')
  .every((scenario) => scenario.implementation_state === 'NOT_IMPLEMENTED' && scenario.test_readiness === 'EXECUTABLE'),
'WP-V5-02 tests must be executable while product scenarios remain not implemented.');
const futureScenarios = inventory.scenarios.filter((scenario) => !['WP-V5-00', 'WP-V5-01', 'WP-V5-02'].includes(scenario.work_package));
assert.equal(futureScenarios.length, 64, 'Only WPs after WP-V5-02 remain future/non-executable.');
assert.ok(futureScenarios.every((scenario) => scenario.implementation_state === 'NOT_IMPLEMENTED' && scenario.test_readiness === 'NOT_EXECUTABLE'), 'Scenarios owned by later WPs must remain individually non-executable.');
console.log('PASS V5 Cucumber configuration, WP-V5-00/01 accepted wiring, WP-V5-02 test-only readiness, and later-WP non-executable state.');
