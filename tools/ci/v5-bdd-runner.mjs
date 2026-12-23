import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

export function checkV5WorkPackageReadiness(inventory, wpId, { expectedRed = false, scenarioIds } = {}) {
  const selected = inventory.scenarios.filter((scenario) => scenario.work_package === wpId);
  if (!/^WP-V5-0[0-8]$/.test(wpId) || selected.length === 0) return { ready: false, scenario_ids: [], blockers: ['work package has no inventory scenarios'] };
  const executionScope = scenarioIds ? selected.filter((scenario) => scenarioIds.includes(scenario.scenario_id)) : selected;
  if (scenarioIds) {
    assert.equal(new Set(scenarioIds).size, scenarioIds.length, 'V5 scenario selection cannot contain duplicates.');
    assert.equal(executionScope.length, scenarioIds.length, 'V5 scenario selection must stay inside the selected work package.');
  }
  const blockers = executionScope.filter((scenario) => scenario.test_readiness !== 'EXECUTABLE' || scenario.step_definition_paths.length === 0)
    .map((scenario) => scenario.scenario_id);
  const inventoryEnabled = inventory.status === 'EXECUTION_ENABLED' || (expectedRed && inventory.status === 'PLANNING_ONLY');
  return { ready: blockers.length === 0 && inventoryEnabled, scenario_ids: executionScope.map((scenario) => scenario.scenario_id), blockers };
}

export function buildV5CucumberArgs(inventory, wpId, reportPath, { expectedRed = false, scenarioIds } = {}) {
  const readiness = checkV5WorkPackageReadiness(inventory, wpId, { expectedRed, scenarioIds });
  assert.ok(readiness.scenario_ids.length > 0, `No acceptance scenarios are mapped to ${wpId}.`);
  const selected = inventory.scenarios.filter((scenario) => scenario.work_package === wpId && readiness.scenario_ids.includes(scenario.scenario_id));
  const tagExpression = `(${readiness.scenario_ids.map((scenarioId) => `@${scenarioId}`).join(' or ')}) and not @wip`;
  const stepDefinitionPaths = [...new Set(selected.flatMap((scenario) => scenario.step_definition_paths))].sort();
  const args = [
    '--config', 'cucumber.v5.cjs',
    '--format', 'progress',
    '--format', `json:${reportPath}`,
    '--tags', tagExpression,
  ];
  for (const stepPath of stepDefinitionPaths) args.push('--import', stepPath);
  return { args, tag_expression: tagExpression, feature_paths: [...new Set(selected.flatMap((scenario) => scenario.feature_paths))].sort(), step_definition_paths: stepDefinitionPaths };
}

export function validateV5CucumberReport(report, expectedScenarios) {
  assert.ok(Array.isArray(report), 'V5 Cucumber JSON report must be a feature array.');
  const scenarioResults = new Map();
  for (const feature of report) {
    for (const element of feature.elements ?? []) {
      const id = (element.tags ?? []).map((tag) => String(tag.name).replace(/^@/, '')).find((tag) => /^(?:AT|NAT)-\d{3}$/.test(tag));
      if (!id) continue;
      const statuses = (element.steps ?? []).map((step) => step.result?.status);
      scenarioResults.set(id, statuses.length > 0 && statuses.every((status) => status === 'passed') ? 'passed' : 'failed');
    }
  }
  const missing = expectedScenarios.map((scenario) => scenario.scenario_id).filter((id) => !scenarioResults.has(id));
  assert.deepEqual(missing, [], `V5 Cucumber report omitted selected scenarios: ${missing.join(', ')}`);
  const failed = expectedScenarios.map((scenario) => scenario.scenario_id).filter((id) => scenarioResults.get(id) !== 'passed');
  assert.deepEqual(failed, [], `V5 Cucumber scenarios did not pass: ${failed.join(', ')}`);
  return { passed_scenarios: expectedScenarios.length, failed_scenarios: 0, skipped_scenarios: 0 };
}

export function resolveV5ExecutionScenarioIds(manifest, { expectedRed = false } = {}) {
  const primaryIds = manifest.primary_scenario_ids ?? [];
  if (expectedRed || manifest.implementation_status === 'NOT_STARTED') return primaryIds;
  const deferredIds = (manifest.owner_approved_exceptions ?? []).map((item) => item.scenario_id);
  return primaryIds.filter((scenarioId) => !deferredIds.includes(scenarioId));
}

function sanitizeOutput(value, env) {
  let output = String(value ?? '');
  for (const [key, secret] of Object.entries(env)) {
    if (!/(?:SECRET|TOKEN|PASSWORD|CREDENTIAL|DATABASE_URL|ACCESS_KEY|API_KEY)/i.test(key) || typeof secret !== 'string' || secret.length < 4) continue;
    output = output.split(secret).join('[REDACTED]');
  }
  return output.replace(/(postgres(?:ql)?:\/\/)[^\s/@:]+:[^\s/@]+@/gi, '$1[REDACTED]@');
}

export async function runV5WorkPackage({ root = process.cwd(), wpId, inventoryPath = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json', reportPath, expectedRed = false, scenarioIds } = {}) {
  const inventory = JSON.parse(readFileSync(path.join(root, inventoryPath), 'utf8'));
  validateV5AcceptanceInventory(inventory, root);
  let selectedScenarioIds = scenarioIds;
  const manifestPath = `tools/ci/gate-manifests/${wpId?.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`;
  if (!selectedScenarioIds && existsSync(path.join(root, manifestPath))) {
    const manifest = JSON.parse(readFileSync(path.join(root, manifestPath), 'utf8'));
    selectedScenarioIds = resolveV5ExecutionScenarioIds(manifest, { expectedRed });
  }
  const readiness = checkV5WorkPackageReadiness(inventory, wpId, { expectedRed, scenarioIds: selectedScenarioIds });
  assert.ok(readiness.scenario_ids.length > 0, `No V5 scenarios selected for ${wpId}.`);
  const destination = reportPath ?? `artifacts/v5/bdd/${wpId}/cucumber-report.json`;
  const absoluteReportPath = path.join(root, destination);
  mkdirSync(path.dirname(absoluteReportPath), { recursive: true });
  if (!readiness.ready) {
    const record = { schema_version: 1, work_package: wpId, status: 'NOT_EXECUTED', reason: 'mandatory scenario or step definition is not implemented', scenario_ids: readiness.scenario_ids, blocked_scenario_ids: readiness.blockers };
    writeFileSync(absoluteReportPath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    console.error(`${wpId} is not executable; ${readiness.blockers.length} scenario(s) remain NOT_IMPLEMENTED.`);
    return { exit_code: 1, report_path: destination, status: record.status };
  }
  const selection = buildV5CucumberArgs(inventory, wpId, destination, { expectedRed, scenarioIds: selectedScenarioIds });
  const cucumberCli = fileURLToPath(new URL('../../node_modules/@cucumber/cucumber/bin/cucumber.js', import.meta.url));
  const child = spawnSync(process.execPath, ['--import=tsx', cucumberCli, ...selection.args], { cwd: root, env: process.env, encoding: 'utf8', timeout: 60 * 60 * 1000 });
  const raw = sanitizeOutput(`${child.stdout ?? ''}${child.stderr ? `${child.stdout ? '\n' : ''}${child.stderr}` : child.error ? `\n${child.error.message}` : ''}`, process.env);
  const rawPath = destination.replace(/\.json$/i, '.raw.log');
  mkdirSync(path.dirname(path.join(root, rawPath)), { recursive: true });
  writeFileSync(path.join(root, rawPath), raw, 'utf8');
  if (child.status !== 0) return { exit_code: child.status ?? 1, report_path: destination, raw_log: rawPath, status: 'FAILED' };
  const report = JSON.parse(readFileSync(absoluteReportPath, 'utf8'));
  const summary = validateV5CucumberReport(report, inventory.scenarios.filter((scenario) => scenario.work_package === wpId && readiness.scenario_ids.includes(scenario.scenario_id)));
  const manifest = JSON.parse(readFileSync(path.join(root, manifestPath), 'utf8'));
  const exceptions = expectedRed ? [] : (manifest.owner_approved_exceptions ?? []).filter((item) => !readiness.scenario_ids.includes(item.scenario_id));
  const accountingPath = destination.replace(/cucumber-report\.json$/i, 'execution-accounting.json');
  const accounting = { schema_version: 1, work_package: wpId,
    status: exceptions.length ? 'PASSED_WITH_OWNER_APPROVED_EXCEPTION' : 'PASSED',
    passed_scenario_ids: readiness.scenario_ids, passed_scenario_count: summary.passed_scenarios,
    approved_exceptions: exceptions, unaccounted_scenario_ids: [] };
  writeFileSync(path.join(root, accountingPath), `${JSON.stringify(accounting, null, 2)}\n`, 'utf8');
  return { exit_code: 0, report_path: destination, raw_log: rawPath, accounting_path: accountingPath, status: accounting.status, summary };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wpId = process.argv[2] ?? process.env.V5_WP_ID;
  runV5WorkPackage({ wpId }).then((result) => { process.exitCode = result.exit_code; }).catch((error) => {
    console.error(error?.message ?? error);
    process.exitCode = 1;
  });
}
