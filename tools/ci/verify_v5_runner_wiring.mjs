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
const wp01PrimaryIds = wp01Manifest.scenario_contracts.map((contract) => contract.scenario_id);
assert.equal(inventory.scenarios.filter((scenario) => wp01PrimaryIds.includes(scenario.scenario_id)).length, 21,
  'WP-V5-01 original green acceptance must retain its complete 21-scenario selection outside controlled re-entry overlays.');
assert.deepEqual(wp01Manifest.controlled_reentry_overlays.flatMap((overlay) => overlay.scenario_ids).sort(), ['AT-084', 'AT-085']);
const wp02Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-02.json', 'utf8'));
validateV5WpStartManifest(wp02Manifest, { root: process.cwd(), inventory });
assert.equal(wp02Manifest.implementation_status, 'IMPLEMENTED', 'WP-V5-02 accepted development exit must be reflected in its manifest.');
assert.deepEqual(wp02Manifest.expected_red.scenario_ids, ['AT-078'], 'WP-V5-02 start gate must target AT-078 for expected-red.');
const wp02Owned = inventory.scenarios.filter((scenario) => scenario.work_package === 'WP-V5-02');
assert.deepEqual(wp02Owned.filter((scenario) => wp02Manifest.primary_scenario_ids.includes(scenario.scenario_id)).map((scenario) => scenario.scenario_id).sort(), wp02Manifest.primary_scenario_ids.slice().sort());
assert.ok(wp02Owned.filter((scenario) => wp02Manifest.primary_scenario_ids.includes(scenario.scenario_id))
  .every((scenario) => scenario.test_readiness === 'EXECUTABLE'), 'WP-V5-02 primary scenarios must have mapped steps.');
assert.ok(wp02Owned.filter((scenario) => wp02Manifest.composite_scenario_ids.includes(scenario.scenario_id))
  .every((scenario) => scenario.test_readiness === 'NOT_EXECUTABLE'), 'Composite parents must stay non-executable until all WP slices are integrated.');
const wp03Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-03.json', 'utf8'));
validateV5WpStartManifest(wp03Manifest, { root: process.cwd(), inventory });
assert.ok(['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(wp03Manifest.status));
assert.equal(wp03Manifest.implementation_status, 'IMPLEMENTED');
assert.deepEqual(wp03Manifest.expected_red.scenario_ids, ['AT-010']);
const wp03Owned = inventory.scenarios.filter((scenario) => scenario.work_package === 'WP-V5-03');
assert.equal(wp03Owned.length, 8);
assert.ok(wp03Owned.filter((scenario) => ['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035'].includes(scenario.scenario_id)).every((scenario) => scenario.test_readiness === 'EXECUTABLE' && scenario.implementation_state === 'IMPLEMENTED'));
assert.ok(wp03Owned.filter((scenario) => !['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035'].includes(scenario.scenario_id)).every((scenario) => scenario.test_readiness === 'NOT_EXECUTABLE' && scenario.implementation_state === 'NOT_IMPLEMENTED'));
const laterScenarios = inventory.scenarios.filter((scenario) => !['WP-V5-00', 'WP-V5-01', 'WP-V5-02', 'WP-V5-03'].includes(scenario.work_package));
assert.equal(laterScenarios.length, 62, 'WP-V5-04 R001 adds two scenarios while WP-V5-05 through WP-V5-08 retain their complete inventory.');
const wp04Scenarios = laterScenarios.filter((scenario) => scenario.work_package === 'WP-V5-04');
assert.equal(wp04Scenarios.length, 12, 'WP-V5-04 inventory must include its ten original scenarios and two R001 scenarios.');
assert.ok(wp04Scenarios.filter((scenario) => ['AT-017', 'AT-018', 'AT-020', 'AT-024', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040'].includes(scenario.scenario_id)).every((scenario) => scenario.test_readiness === 'EXECUTABLE' && scenario.implementation_state === 'IMPLEMENTED'), 'WP-V5-04 implemented evidence scenarios must have executable bindings.');
assert.ok(wp04Scenarios.filter((scenario) => scenario.scenario_id === 'AT-016').every((scenario) => scenario.test_readiness === 'NOT_EXECUTABLE' && scenario.implementation_state === 'NOT_IMPLEMENTED'), 'WP-V5-04 AT-016 must remain visible and open under the explicit WP-V5-07 deferral.');
assert.ok(wp04Scenarios.filter((scenario) => ['AT-086', 'AT-087'].includes(scenario.scenario_id)).every((scenario) => scenario.test_readiness === 'EXECUTABLE' && scenario.implementation_state === 'IMPLEMENTED'), 'WP-V5-04 R001 scenarios must have executable bindings and passing runtime implementations.');
assert.deepEqual(laterScenarios.filter((scenario) => scenario.work_package === 'WP-V5-05' && scenario.implementation_state === 'IMPLEMENTED')
  .map((scenario) => scenario.scenario_id).sort(), ['AT-044','AT-045','AT-046','AT-067','AT-068','AT-069','AT-080'].sort(), 'WP-V5-05 implementation status must reflect seven verified runtime slices.');
assert.ok(laterScenarios.filter((scenario) => scenario.work_package === 'WP-V5-05' && scenario.scenario_id === 'AT-080')
  .every((scenario) => scenario.test_readiness === 'EXECUTABLE' && scenario.implementation_state === 'IMPLEMENTED'), 'WP-V5-05 AT-080 runtime behavior must remain executable.');
const wp06Manifest = JSON.parse(readFileSync('tools/ci/gate-manifests/v5-wp-06.json', 'utf8'));
validateV5WpStartManifest(wp06Manifest, { root: process.cwd(), inventory });
assert.equal(wp06Manifest.implementation_status, 'IN_PROGRESS', 'WP-V5-06 implementation proceeds only under the recorded owner process exception while its start gate remains not passed.');
assert.deepEqual(wp06Manifest.expected_red.scenario_ids, ['AT-051'], 'WP-V5-06 expected-red must select the declared AT-051 behavior contract.');
assert.ok(laterScenarios.filter((scenario) => scenario.work_package === 'WP-V5-06')
  .every((scenario) => scenario.test_readiness === 'EXECUTABLE'
    && scenario.implementation_state === (['AT-013','AT-048','AT-051','AT-052','AT-053','AT-072','AT-073'].includes(scenario.scenario_id) ? 'IMPLEMENTED' : 'NOT_IMPLEMENTED')),
  'WP-V5-06 must report AT-013/AT-048/AT-051/AT-052/AT-053/AT-072/AT-073 as implemented and preserve the remaining two primary scenarios as open.');
assert.ok(laterScenarios.filter((scenario) => scenario.work_package !== 'WP-V5-04' && !(scenario.work_package === 'WP-V5-05' && ['AT-044','AT-045','AT-046','AT-067','AT-068','AT-069','AT-080'].includes(scenario.scenario_id)))
  .filter((scenario) => !(scenario.work_package === 'WP-V5-05' && ['AT-045','AT-046','AT-069'].includes(scenario.scenario_id)))
  .filter((scenario) => scenario.work_package !== 'WP-V5-06')
  .every((scenario) => scenario.test_readiness === 'NOT_EXECUTABLE'), 'Later WP scenarios remain unbound outside the verified WP-V5-05 runtime slices.');
console.log('PASS V5 Cucumber configuration, WP-V5-00 through WP-V5-06 wiring, WP-V5-02/03 primary/composite scope, WP-V5-04 R001 overlays, AT-016 deferred to WP-V5-07, and WP-V5-05/06 runtime and pre-start bindings.');
