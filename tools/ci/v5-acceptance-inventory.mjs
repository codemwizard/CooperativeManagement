import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const V5_FEATURE_GLOB = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/features/**/*.feature';
const V5_ROOT = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/features/';
const V5_STEP_MAP_PATH = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-step-definition-map.json';
const REQUIREMENT_TAG = /^(?:FR|NFR|DOM|SEC)-[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const ACCEPTANCE_TAG = /^(?:AT|NAT)-\d{3}$/;

function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"' && line[index + 1] === '"' && quoted) { field += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { fields.push(field); field = ''; }
    else field += char;
  }
  fields.push(field);
  return fields;
}

function readSourceRequirements(root) {
  const prsPath = path.join(root, 'SYMPHONY_V5-Implementation-Plan/02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md');
  const matrixPath = path.join(root, 'SYMPHONY_V5-Implementation-Plan/04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv');
  const prs = readFileSync(prsPath, 'utf8');
  const rows = prs.split(/\r?\n/).filter((line) => /^\|\s*(?:AT|NAT)-\d{3}\s*\|/.test(line));
  const acceptance = new Map();
  for (const line of rows) {
    const cells = line.split('|').map((cell) => cell.trim()).slice(1, -1);
    const id = cells[0];
    const requirementCell = id.startsWith('AT-') ? cells[2] : cells[1];
    const qaCard = id.startsWith('AT-') ? cells[3] : cells.at(-1);
    const requirements = (requirementCell ?? '').split(/[;,]/).map((value) => value.trim()).filter((value) => REQUIREMENT_TAG.test(value));
    if (id && requirements.length && qaCard) acceptance.set(id, { requirements, qaCard });
  }
  const matrixLines = readFileSync(matrixPath, 'utf8').split(/\r?\n/).filter(Boolean);
  const matrix = new Map(matrixLines.slice(1).map(parseCsvLine)
    .filter((cells) => cells[0] === 'PRS_REQUIREMENT')
    .map((cells) => [cells[1], cells[14]]));
  return { acceptance, matrix };
}

function collectFeatureFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectFeatureFiles(absolute);
    return entry.isFile() && entry.name.endsWith('.feature') ? [absolute] : [];
  }).sort();
}

function parseFeatureScenarios(content, relativePath, sources) {
  const lines = content.split(/\r?\n/);
  const scenarios = [];
  let pendingTags = [];
  let featureTitle = '';
  for (const line of lines) {
    const feature = line.match(/^\s*Feature:\s*(.+?)\s*$/);
    if (feature) featureTitle = feature[1];
    const tagLine = line.match(/^\s*(@[A-Za-z0-9_-]+(?:\s+@[A-Za-z0-9_-]+)*)\s*$/);
    if (tagLine) {
      pendingTags = [...pendingTags, ...tagLine[1].split(/\s+/).map((tag) => tag.slice(1))];
      continue;
    }
    const scenario = line.match(/^\s*Scenario(?: Outline)?:\s*(.+?)\s*$/);
    if (!scenario) continue;
    const ids = pendingTags.filter((tag) => ACCEPTANCE_TAG.test(tag));
    assert.equal(ids.length, 1, `${relativePath}: each V5 scenario needs exactly one AT/NAT identifier tag.`);
    const scenarioId = ids[0];
    assert.ok(!pendingTags.includes('wip'), `${relativePath}: ${scenarioId} cannot be tagged @wip in the mandatory V5 inventory.`);
    const source = sources.acceptance.get(scenarioId);
    assert.ok(source, `${scenarioId} is missing from the canonical V5 PRS acceptance table.`);
    const taggedRequirements = pendingTags.filter((tag) => REQUIREMENT_TAG.test(tag));
    const covered = [...new Set([...source.requirements, ...taggedRequirements])];
    const primary = source.requirements[0];
    const workPackage = sources.matrix.get(primary);
    assert.match(workPackage ?? '', /^WP-V5-\d{2}$/, `${scenarioId}: primary requirement ${primary} has no single owning V5 WP in the traceability matrix.`);
    const wpNumber = workPackage.slice(-2);
    scenarios.push({
      scenario_id: scenarioId,
      title: scenario[1],
      primary_requirement_id: primary,
      covered_requirement_ids: covered,
      owning_qa_card: source.qaCard,
      work_package: workPackage,
      feature_paths: [relativePath],
      step_definition_paths: [],
      tags: pendingTags,
      runner_profile: `v5-wp-${wpNumber}`,
      implementation_state: 'NOT_IMPLEMENTED',
    });
    pendingTags = [];
  }
  return { featureTitle, scenarios };
}

export function buildV5AcceptanceInventory(root = process.cwd()) {
  const featureDirectory = path.join(root, V5_ROOT);
  const sources = readSourceRequirements(root);
  const scenarios = applyStepDefinitionMap(readFeatureScenarios(root, featureDirectory, sources), root);
  scenarios.sort((left, right) => left.scenario_id.localeCompare(right.scenario_id));
  const inventory = {
    schema_version: 1,
    version: '1.0.0',
    status: scenarios.some((scenario) => scenario.test_readiness === 'EXECUTABLE') ? 'EXECUTION_ENABLED' : 'PLANNING_ONLY_NOT_EXECUTABLE',
    source_baseline: 'PRS v2.0 revised draft and master traceability matrix v2.0 revised draft',
    feature_glob: V5_FEATURE_GLOB,
    step_definition_map_path: V5_STEP_MAP_PATH,
    scenarios,
  };
  validateV5AcceptanceInventory(inventory, root);
  return inventory;
}

export function validateV5AcceptanceInventory(inventory, root = process.cwd()) {
  assert.equal(inventory?.schema_version, 1, 'V5 acceptance inventory schema_version must be 1.');
  assert.match(inventory?.version ?? '', /^\d+\.\d+\.\d+$/, 'V5 acceptance inventory version is invalid.');
  assert.ok(['PLANNING_ONLY_NOT_EXECUTABLE', 'EXECUTION_ENABLED'].includes(inventory?.status), 'V5 inventory status is invalid.');
  assert.equal(inventory?.feature_glob, V5_FEATURE_GLOB, 'V5 features must remain isolated from Phase 1 Cucumber paths.');
  assert.ok(Array.isArray(inventory.scenarios) && inventory.scenarios.length > 0, 'V5 acceptance inventory has no scenarios.');
  const seenScenarioIds = new Set();
  for (const item of inventory.scenarios) {
    assert.ok(!seenScenarioIds.has(item.scenario_id), `Duplicate V5 scenario ID: ${item.scenario_id}`);
    seenScenarioIds.add(item.scenario_id);
  }
  assert.equal(inventory.step_definition_map_path, V5_STEP_MAP_PATH, 'V5 inventory must name the versioned step-definition map.');
  const expectedScenarios = applyStepDefinitionMap(readFeatureScenarios(root, path.join(root, V5_ROOT), readSourceRequirements(root)), root);
  const expectedIds = expectedScenarios.map((scenario) => scenario.scenario_id).sort();
  const inventoryIds = inventory.scenarios.map((scenario) => scenario.scenario_id).sort();
  assert.deepEqual(inventoryIds, expectedIds, 'Inventory must account for every scenario in the isolated V5 feature files exactly once.');
  const anyExecutable = expectedScenarios.some((scenario) => scenario.test_readiness === 'EXECUTABLE');
  assert.equal(inventory.status, anyExecutable ? 'EXECUTION_ENABLED' : 'PLANNING_ONLY_NOT_EXECUTABLE', 'Inventory execution status must reflect whether any scenario has mapped executable steps.');
  const expectedById = new Map(expectedScenarios.map((scenario) => [scenario.scenario_id, scenario]));
  const ids = new Set();
  for (const item of inventory.scenarios) {
    assert.match(item.scenario_id ?? '', /^(?:AT|NAT)-\d{3}$/, 'Scenario ID is malformed.');
    assert.ok(!ids.has(item.scenario_id), `Duplicate V5 scenario ID: ${item.scenario_id}`);
    ids.add(item.scenario_id);
    assert.ok(REQUIREMENT_TAG.test(item.primary_requirement_id ?? ''), `${item.scenario_id} primary requirement ID is invalid.`);
    assert.ok(Array.isArray(item.covered_requirement_ids) && item.covered_requirement_ids.length > 0, `${item.scenario_id} requires covered requirement IDs.`);
    assert.ok(item.covered_requirement_ids.includes(item.primary_requirement_id), `${item.scenario_id} primary requirement must be covered.`);
    assert.match(item.owning_qa_card ?? '', /^[A-Z]\d{2}$/, `${item.scenario_id} must have exactly one QA card.`);
    assert.match(item.work_package ?? '', /^WP-V5-\d{2}$/, `${item.scenario_id} must map to exactly one WP.`);
    assert.equal(item.runner_profile, `v5-wp-${item.work_package.slice(-2)}`, `${item.scenario_id} runner profile does not match its WP.`);
    assert.ok(['NOT_IMPLEMENTED', 'IMPLEMENTED'].includes(item.implementation_state), `${item.scenario_id} implementation state is invalid.`);
    assert.ok(['NOT_EXECUTABLE', 'EXECUTABLE'].includes(item.test_readiness), `${item.scenario_id} test readiness is invalid.`);
    assert.equal(item.result, undefined, `${item.scenario_id} cannot have an execution result in the planning inventory.`);
    assert.ok(Array.isArray(item.step_definition_paths), `${item.scenario_id} step_definition_paths must be an array.`);
    if (item.test_readiness === 'NOT_EXECUTABLE') {
      assert.deepEqual(item.step_definition_paths, [], `${item.scenario_id} cannot claim executable tests without mapped step definitions.`);
    } else {
      assert.ok(item.step_definition_paths.length > 0, `${item.scenario_id} implementation needs step definition paths.`);
      for (const stepPath of item.step_definition_paths) {
        assert.ok(stepPath.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/'), `${item.scenario_id} has a non-V5 step definition path.`);
        assert.ok(!stepPath.split(/[\\/]/).includes('..'), `${item.scenario_id} step definition path cannot traverse directories.`);
        assert.ok(existsSync(path.join(root, stepPath)), `${item.scenario_id} step definition is missing: ${stepPath}`);
      }
    }
    assert.ok(Array.isArray(item.feature_paths) && item.feature_paths.length > 0, `${item.scenario_id} needs a V5 feature path.`);
    for (const featurePath of item.feature_paths) {
      assert.ok(featurePath.startsWith(V5_ROOT), `${item.scenario_id} has a non-V5 feature path.`);
      assert.ok(existsSync(path.join(root, featurePath)), `${item.scenario_id} feature path is missing: ${featurePath}`);
    }
    assert.ok(Array.isArray(item.tags) && item.tags.includes(item.scenario_id), `${item.scenario_id} must retain its canonical Gherkin tag.`);
    assert.ok(!item.tags.includes('wip'), `${item.scenario_id} cannot be @wip while included in the mandatory V5 inventory.`);
    const source = expectedById.get(item.scenario_id);
    for (const field of ['title', 'primary_requirement_id', 'owning_qa_card', 'work_package', 'runner_profile', 'implementation_state', 'test_readiness']) {
      assert.equal(item[field], source[field], `${item.scenario_id} ${field} is stale or disagrees with source traceability.`);
    }
    assert.deepEqual(item.covered_requirement_ids, source.covered_requirement_ids, `${item.scenario_id} covered requirements are stale.`);
    assert.deepEqual(item.feature_paths, source.feature_paths, `${item.scenario_id} feature paths are stale.`);
    assert.deepEqual(item.tags, source.tags, `${item.scenario_id} feature tags are stale.`);
    assert.equal(item.implementation_state, source.implementation_state, `${item.scenario_id} implementation state disagrees with the implementation-status map.`);
    assert.equal(item.test_readiness, source.test_readiness, `${item.scenario_id} test readiness disagrees with the step-definition map.`);
    assert.deepEqual(item.step_definition_paths, source.step_definition_paths, `${item.scenario_id} step-definition paths disagree with the step-definition map.`);
  }
  return { scenario_count: inventory.scenarios.length, scenario_ids: [...ids].sort() };
}

function applyStepDefinitionMap(scenarios, root) {
  const map = JSON.parse(readFileSync(path.join(root, V5_STEP_MAP_PATH), 'utf8'));
  assert.equal(map.schema_version, 1, 'V5 step-definition map schema_version must be 1.');
  assert.ok(map.scenarios && typeof map.scenarios === 'object' && !Array.isArray(map.scenarios), 'V5 step-definition map must contain a scenarios object.');
  const scenarioIds = new Set(scenarios.map((scenario) => scenario.scenario_id));
  for (const scenarioId of Object.keys(map.scenarios)) assert.ok(scenarioIds.has(scenarioId), `Step-definition map references unknown scenario ${scenarioId}.`);
  const implementationStates = map.implementation_states ?? {};
  assert.ok(implementationStates && typeof implementationStates === 'object' && !Array.isArray(implementationStates), 'V5 implementation_states must be an object when supplied.');
  for (const scenarioId of Object.keys(implementationStates)) {
    assert.ok(scenarioIds.has(scenarioId), `Implementation-status map references unknown scenario ${scenarioId}.`);
    assert.ok(['NOT_IMPLEMENTED', 'IMPLEMENTED'].includes(implementationStates[scenarioId]), `${scenarioId} implementation state is invalid.`);
  }
  return scenarios.map((scenario) => {
    const stepPaths = map.scenarios[scenario.scenario_id] ?? [];
    assert.ok(Array.isArray(stepPaths), `${scenario.scenario_id} step-definition map entry must be an array.`);
    const implementationState = implementationStates[scenario.scenario_id]
      ?? (stepPaths.length > 0 ? 'IMPLEMENTED' : 'NOT_IMPLEMENTED');
    return {
      ...scenario,
      step_definition_paths: [...stepPaths],
      implementation_state: implementationState,
      test_readiness: stepPaths.length > 0 ? 'EXECUTABLE' : 'NOT_EXECUTABLE',
    };
  });
}

function readFeatureScenarios(root, featureDirectory, sources) {
  return collectFeatureFiles(featureDirectory).flatMap((absolute) => {
    const relativePath = path.relative(root, absolute).split(path.sep).join('/');
    return parseFeatureScenarios(readFileSync(absolute, 'utf8'), relativePath, sources).scenarios;
  }).sort((left, right) => left.scenario_id.localeCompare(right.scenario_id));
}
