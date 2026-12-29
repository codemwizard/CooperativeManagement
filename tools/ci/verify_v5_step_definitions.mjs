import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildV5AcceptanceInventory, validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';
import { buildV5CucumberArgs } from './v5-bdd-runner.mjs';

const root = process.cwd();
const wpId = process.argv[2] ?? process.env.V5_WP_ID;
assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A single V5 work package is required for step-definition readiness.');
const manifestPath = path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const inventory = buildV5AcceptanceInventory(root);
validateV5AcceptanceInventory(inventory, root);
const ownedScenarios = inventory.scenarios.filter((item) => item.work_package === wpId);
const primaryIds = manifest.scenario_contracts?.map((scenario) => scenario.scenario_id)
  ?? manifest.primary_scenario_ids
  ?? ownedScenarios.map((item) => item.scenario_id);
assert.equal(primaryIds.length, manifest.expected_scenarios, `${wpId} primary scenario contracts must match the preserved WP gate scope.`);
const overlayIds = (manifest.controlled_reentry_overlays ?? []).flatMap((overlay) => overlay.scenario_ids ?? []);
assert.equal(new Set(overlayIds).size, overlayIds.length, `${wpId} controlled re-entry overlays cannot repeat scenarios.`);
const selectedIds = [...new Set([...primaryIds, ...overlayIds])];
const deferredExceptions = manifest.implementation_status === 'NOT_STARTED' ? [] : (manifest.owner_approved_exceptions ?? []);
const readinessIds = ['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status) && manifest.implementation_status === 'NOT_STARTED'
  ? manifest.expected_red.scenario_ids
  : selectedIds.filter((id) => !deferredExceptions.some((exception) => exception.scenario_id === id));
const scenarios = ownedScenarios.filter((item) => readinessIds.includes(item.scenario_id));
assert.equal(scenarios.length, readinessIds.length, `${wpId} step readiness selection must match its inventory scope.`);
const expectedReadinessCount = ['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status) && manifest.implementation_status === 'NOT_STARTED'
  ? manifest.expected_red.scenario_ids.length
  : selectedIds.length - deferredExceptions.length;
assert.equal(scenarios.length, expectedReadinessCount, `${wpId} step readiness must include primary and controlled re-entry scenarios and account for every owner-approved exception.`);
assert.ok(scenarios.every((item) => item.test_readiness === 'EXECUTABLE'), `${wpId} has scenarios without executable Cucumber steps.`);
for (const id of manifest.composite_scenario_ids ?? []) {
  assert.ok(ownedScenarios.some((item) => item.scenario_id === id), `${id} composite parent must remain visible in the owning WP inventory.`);
}
const selection = buildV5CucumberArgs(inventory, wpId, 'artifacts/v5/step-readiness/unused.json', { scenarioIds: readinessIds });
const args = [];
for (let index = 0; index < selection.args.length; index += 1) {
  if (selection.args[index] === '--format') { index += 1; continue; }
  args.push(selection.args[index]);
}
args.push('--dry-run');
const cliPath = fileURLToPath(new URL('../../node_modules/@cucumber/cucumber/bin/cucumber.js', import.meta.url));
const result = spawnSync(process.execPath, ['--import=tsx', cliPath, ...args], { cwd: root, env: process.env, encoding: 'utf8' });
const output = `${result.stdout ?? ''}${result.stderr ? `${result.stdout ? '\n' : ''}${result.stderr}` : ''}`;
if (output) process.stdout.write(output);
if (result.status !== 0 || /Ambiguous scenarios:|Multiple matching step definitions found:|Undefined steps?:|Undefined scenarios:/i.test(output)) {
  console.error(`${wpId} has undefined, ambiguous, or invalid step definitions.`);
  process.exitCode = result.status ?? 1;
} else {
  console.log(`PASS ${wpId}: Cucumber step bindings are syntactically executable for ${primaryIds.length} primary and ${overlayIds.length} controlled re-entry scenario(s); ${deferredExceptions.length} owner-approved exception(s) remain separately accounted. Composite parent slices are tracked separately. This --dry-run does not execute scenario behavior or validate persistence.`);
}
