import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

const WP_PATTERN = /^WP-V5-0[0-8]$/;

export function validateV5WpStartManifest(manifest, { root = process.cwd(), inventory } = {}) {
  assert.equal(manifest?.schema_version, 1, 'V5 WP start manifest schema_version must be 1.');
  assert.match(manifest?.version ?? '', /^\d+\.\d+\.\d+$/, 'V5 WP start manifest version must be semantic.');
  assert.match(manifest?.work_package ?? '', WP_PATTERN, 'V5 WP start manifest work_package is invalid.');
  assert.equal(manifest.gate_id, `v5-wp-${manifest.work_package.slice(-2)}`, 'V5 WP start manifest gate_id must match its work package.');
  assert.equal(manifest.phase, 2, 'V5 WP start manifest must target Phase 2.');
  assert.ok(manifest.branch_pattern, 'V5 WP start manifest requires a source-branch pattern.');
  assert.doesNotThrow(() => new RegExp(manifest.branch_pattern), 'V5 WP start branch pattern is invalid.');
  assert.equal(manifest.primary_qa_card, 'A01', 'WP-V5-00 primary QA card must match its WP card.');
  assert.ok(Array.isArray(manifest.scenario_contracts), 'V5 WP start manifest requires scenario contracts.');
  assert.ok(Array.isArray(manifest.non_bdd_checks) && manifest.non_bdd_checks.length > 0, 'V5 WP start manifest requires non-BDD checks.');
  assert.equal(manifest.expected_red?.mode, 'assertion_failure', 'V5 WP start manifest must require an expected behavior assertion failure.');
  assert.ok(manifest.expected_red?.signature, 'V5 WP start manifest requires an expected-red signature.');
  assert.equal(manifest.durable_evidence?.required, true, 'V5 WP start manifest must require durable evidence.');
  assert.ok(manifest.durable_evidence?.provider, 'V5 WP start manifest must identify its configured durable evidence provider.');

  if (manifest.work_package === 'WP-V5-00') {
    assert.equal(manifest.test_boundary?.kind, 'domain_command_bus', 'WP-V5-00 must test the shared domain command-bus boundary.');
    assert.equal(manifest.test_boundary?.path, 'packages/domain/src/kernel/command-bus.ts', 'WP-V5-00 test boundary must use the real CommandBus implementation.');
    assert.equal(manifest.test_boundary?.export, 'CommandBus.dispatchOperational', 'WP-V5-00 test boundary must enforce operational context through CommandBus.dispatchOperational.');
    assert.deepEqual([...manifest.test_boundary.assertions].sort(), ['deterministic_validation_rejection', 'no_aggregate_write', 'no_event_write', 'no_ledger_write'].sort(), 'WP-V5-00 must verify rejection and all no-partial-write assertions.');
    assert.equal(manifest.test_boundary?.activity_api_implementation_work_package, 'WP-V5-03', 'The production Activity API belongs to WP-V5-03.');
    const reconciliationPath = manifest.scope_reconciliation_path;
    assert.ok(typeof reconciliationPath === 'string' && reconciliationPath.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/'), 'WP-V5-00 reconciliation must remain in the V5 QA tree.');
    assert.ok(!reconciliationPath.split(/[\\/]/).includes('..'), 'WP-V5-00 reconciliation path cannot traverse directories.');
    const reconciliation = JSON.parse(readFileSync(path.join(root, reconciliationPath), 'utf8'));
    assert.equal(reconciliation.work_package, 'WP-V5-00', 'WP-V5-00 reconciliation names the wrong package.');
    assert.equal(reconciliation.scenario_id, 'AT-004', 'WP-V5-00 reconciliation must cover AT-004.');
    assert.equal(reconciliation.primary_requirement_id, 'DOM-001', 'WP-V5-00 reconciliation primary requirement must be DOM-001.');
    assert.equal(reconciliation.scenario_qa_owner, 'C06', 'AT-004 QA ownership must match the PRS.');
    assert.equal(reconciliation.primary_qa_card, manifest.primary_qa_card, 'WP primary QA ownership disagrees with the reconciliation.');
    assert.equal(reconciliation.ownership_resolution?.scenario_qa_owner_is_wp_primary_qa_card_conflict, false, 'Scenario and WP primary QA ownership are separate roles.');
    assert.equal(reconciliation.wp_v5_00_contract?.boundary, `${manifest.test_boundary.path}#${manifest.test_boundary.export}`, 'WP-V5-00 contract boundary disagrees with the gate manifest.');
    const handoffs = reconciliation.requirement_implementation_handoff;
    const expectedRequirements = Array.from({ length: 10 }, (_, index) => `DOM-${String(index + 1).padStart(3, '0')}`);
    assert.deepEqual(handoffs?.map((item) => item.requirement_id).sort(), expectedRequirements.sort(), 'WP-V5-00 must reconcile every primary DOM requirement to its shared contract and product implementation packages.');
    assert.ok(handoffs.every((item) => item.foundation_contract && item.product_work_packages.length > 0), 'Each WP-V5-00 DOM handoff requires a foundation contract and product implementation package.');
    assert.equal(reconciliation.shared_foundation_status, 'IMPLEMENTED_LOCALLY', 'WP-V5-00 shared foundation implementation status is not recorded.');
    assert.equal(reconciliation.wp_exit_status, 'ACCEPTED_FOR_DEVELOPMENT', 'WP-V5-00 development exit must be accepted before starting dependent WPs.');
    assert.equal(reconciliation.independent_review_status, 'PASS_FOR_LOCAL_FOUNDATION_CLOSEOUT', 'WP-V5-00 independent foundation review disposition must be recorded.');
    const architecturePath = reconciliation.shared_foundation_document;
    assert.ok(typeof architecturePath === 'string' && architecturePath.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/'), 'WP-V5-00 architecture handoff document must remain in the V5 implementation tree.');
    assert.ok(!architecturePath.split(/[\\/]/).includes('..') && existsSync(path.join(root, architecturePath)), 'WP-V5-00 architecture handoff document is missing or unsafe.');
  }

  const inventoryPath = manifest.inventory_path;
  assert.ok(typeof inventoryPath === 'string' && inventoryPath.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/'), 'V5 WP start manifest inventory path must remain inside the V5 QA tree.');
  assert.ok(!inventoryPath.split(/[\\/]/).includes('..'), 'V5 WP start manifest inventory path cannot traverse directories.');
  assert.ok(existsSync(path.join(root, inventoryPath)), `V5 WP start manifest inventory does not exist: ${inventoryPath}`);
  const acceptedInventory = inventory ?? JSON.parse(readFileSync(path.join(root, inventoryPath), 'utf8'));
  validateV5AcceptanceInventory(acceptedInventory, root);

  const selected = acceptedInventory.scenarios.filter((item) => item.work_package === manifest.work_package);
  const selectedIds = selected.map((item) => item.scenario_id).sort();
  assert.equal(manifest.expected_scenarios, selected.length, 'V5 WP start manifest expected scenario count disagrees with its primary inventory scope.');
  const contractedIds = manifest.scenario_contracts.map((item) => item.scenario_id).sort();
  assert.deepEqual(contractedIds, selectedIds, 'WP start manifest scenario IDs must exactly match the inventory selection.');
  for (const contract of manifest.scenario_contracts) {
    const scenario = selected.find((item) => item.scenario_id === contract.scenario_id);
    assert.ok(scenario, `Scenario ${contract.scenario_id} is missing from the selected WP inventory.`);
    assert.equal(contract.primary_requirement_id, scenario.primary_requirement_id, `${contract.scenario_id} primary requirement disagrees with inventory.`);
    assert.equal(contract.owning_qa_card, scenario.owning_qa_card, `${contract.scenario_id} QA owner disagrees with inventory.`);
    assert.deepEqual([...contract.covered_requirement_ids].sort(), [...scenario.covered_requirement_ids].sort(), `${contract.scenario_id} covered requirements disagree with inventory.`);
    assert.equal(contract.expected_outcome, 'behavior_assertion_failure', `${contract.scenario_id} must declare the expected red outcome.`);
  }
  assert.ok(Array.isArray(manifest.supporting_scenarios), 'V5 WP start manifest must explicitly identify cross-WP scenarios listed for support on its card.');
  assert.ok(typeof manifest.work_package_card_path === 'string' && manifest.work_package_card_path.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/work-packages/'), 'V5 WP start manifest must point to its WP card.');
  assert.ok(!manifest.work_package_card_path.split(/[\\/]/).includes('..'), 'V5 WP card path cannot traverse directories.');
  const wpCardPath = path.join(root, manifest.work_package_card_path);
  assert.ok(existsSync(wpCardPath), `V5 WP card is missing: ${wpCardPath}`);
  const wpCard = readFileSync(wpCardPath, 'utf8');
  const acceptanceSection = wpCard.match(/^## 4\. Acceptance coverage\s*([\s\S]*?)(?=^## 5\.)/m)?.[1] ?? '';
  const cardScenarioIds = [...acceptanceSection.matchAll(/\b(?:AT|NAT)-\d{3}\b/g)].map((match) => match[0]).sort();
  const selectedSet = new Set(selectedIds);
  const supportingIds = manifest.supporting_scenarios.map((item) => item.scenario_id).sort();
  assert.deepEqual([...selectedIds, ...supportingIds].sort(), cardScenarioIds, 'WP card acceptance IDs must reconcile to selected primary scenarios plus explicitly owned supporting scenarios.');
  assert.equal(new Set(supportingIds).size, supportingIds.length, 'WP start manifest has duplicate supporting scenario IDs.');
  for (const support of manifest.supporting_scenarios) {
    assert.ok(!selectedSet.has(support.scenario_id), `${support.scenario_id} cannot be both selected and supporting.`);
    const scenario = acceptedInventory.scenarios.find((item) => item.scenario_id === support.scenario_id);
    assert.ok(scenario, `Supporting scenario ${support.scenario_id} is missing from inventory.`);
    assert.equal(support.work_package, scenario.work_package, `${support.scenario_id} supporting WP disagrees with primary inventory ownership.`);
    assert.equal(support.owning_qa_card, scenario.owning_qa_card, `${support.scenario_id} supporting QA card disagrees with primary inventory ownership.`);
    assert.notEqual(support.work_package, manifest.work_package, `${support.scenario_id} is listed as supporting but is primarily owned by ${manifest.work_package}.`);
  }
  return { selected, inventory: acceptedInventory };
}

export function assessV5WpStartReadiness(manifest, { root = process.cwd(), inventory } = {}) {
  const { selected } = validateV5WpStartManifest(manifest, { root, inventory });
  const blockers = [];
  if (!['READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status)) blockers.push(`manifest status is ${manifest.status}; expected READY_FOR_EXPECTED_RED or EXPECTED_RED_ACCEPTED`);
  if (manifest.status === 'EXPECTED_RED_ACCEPTED') {
    const accepted = manifest.expected_red?.accepted_evidence;
    if (accepted?.status !== 'EXPECTED_RED' || !/^[a-f0-9]{40,64}$/i.test(accepted?.base_sha ?? '') || !/^[a-f0-9]{40,64}$/i.test(accepted?.test_only_sha ?? '') || !['git_commit', 'working_tree_sha256'].includes(accepted?.test_only_sha_kind) || !/^[a-f0-9]{64}$/i.test(accepted?.report_sha256 ?? '') || !/^[a-f0-9]{64}$/i.test(accepted?.pointer_sha256 ?? '') || accepted?.pointer_object_key !== `evidence/v5/${manifest.work_package.toLowerCase()}/expected-red/evidence-pointer.json`) {
      blockers.push('accepted expected-red evidence reference is missing or malformed');
    }
  }
  for (const scenario of selected) {
    if (scenario.implementation_state !== 'IMPLEMENTED') blockers.push(`${scenario.scenario_id} has no executable step definitions`);
    if (scenario.step_definition_paths.length === 0) continue;
    for (const stepPath of scenario.step_definition_paths) {
      if (!existsSync(path.join(root, stepPath))) blockers.push(`${scenario.scenario_id} step definition is missing: ${stepPath}`);
    }
  }
  if (manifest.durable_evidence?.provider !== 'SeaweedFS' || manifest.durable_evidence?.provider_status !== 'DEVELOPMENT_LOCAL') {
    blockers.push('development evidence store is not configured for local SeaweedFS use');
  }
  if (!process.env.V5_EVIDENCE_S3_ACCESS_KEY_ID || !process.env.V5_EVIDENCE_S3_SECRET_ACCESS_KEY) {
    blockers.push('development SeaweedFS credentials are not loaded in this process');
  }
  const expectedRedRunner = manifest.expected_red?.test_only_runner;
  if (typeof expectedRedRunner !== 'string' || !expectedRedRunner.startsWith('tools/ci/') || expectedRedRunner.split(/[\\/]/).includes('..') || !existsSync(path.join(root, expectedRedRunner))) {
    blockers.push('test-only expected-red runner is not configured or is missing');
  }
  return { ready: blockers.length === 0, work_package: manifest.work_package, scenario_ids: selected.map((item) => item.scenario_id), blockers };
}
