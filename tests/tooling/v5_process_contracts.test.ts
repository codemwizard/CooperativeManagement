import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildV5AcceptanceInventory, validateV5AcceptanceInventory } from '../../tools/ci/v5-acceptance-inventory.mjs';
import { validateV5EvidenceEntries } from '../../tools/ci/v5-evidence-policy.mjs';
import { buildV5CucumberArgs, checkV5WorkPackageReadiness, resolveV5ExecutionScenarioIds, validateV5CucumberDryRunReport, validateV5CucumberReport } from '../../tools/ci/v5-bdd-runner.mjs';
import { assessV5WpStartReadiness, validateV5WpStartManifest, verifyV5HostedExpectedRedSnapshot, v5WpPostGateMode } from '../../tools/ci/v5-wp-start-gate.mjs';
import { extractCanonicalDecisionEntries, validateDecisionHistory, validateDecisionTracker } from '../../tools/ci/v5-decision-tracker.mjs';
import { validateV5ReentryManifest, v5ReentryEvidencePaths } from '../../tools/ci/v5-controlled-reentry.mjs';
import { parseGitPorcelainPaths } from '../../tools/ci/git-status-paths.mjs';
import { buildV5HostedExpectedRedSeedPlan } from '../../tools/ci/seed_v5_hosted_expected_red.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('V5 process acceptance inventory', () => {
  it('parses NUL-delimited Git status paths with spaces without treating them as quoted text', () => {
    expect(parseGitPorcelainPaths('?? Prototype-Remediation-Directive-v1.1/Prototype/docs/Business/COST BREAKDOWN.pdf\0 M tools/ci/runner.mjs\0'))
      .toEqual(['Prototype-Remediation-Directive-v1.1/Prototype/docs/Business/COST BREAKDOWN.pdf', 'tools/ci/runner.mjs']);
  });
  it('accounts for every scenario while exposing only explicitly mapped executable steps', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const validated = validateV5AcceptanceInventory(inventory, root);
    expect(validated.scenario_count).toBeGreaterThan(90);
    expect(validated.scenario_count).toBe(inventory.scenarios.length);
    expect(inventory.scenarios.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED').map((scenario: { scenario_id: string }) => scenario.scenario_id).sort()).toEqual([
      'AT-001', 'AT-002', 'AT-003', 'AT-004', 'AT-005', 'AT-006', 'AT-007', 'AT-008', 'AT-009', 'AT-010', 'AT-011', 'AT-012', 'AT-013', 'AT-014', 'AT-015', 'AT-017', 'AT-018', 'AT-020', 'AT-021', 'AT-023', 'AT-024',
      'AT-025', 'AT-026', 'AT-027', 'AT-028', 'AT-029', 'AT-030', 'AT-031', 'AT-032', 'AT-033', 'AT-034', 'AT-035', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040', 'AT-044', 'AT-045', 'AT-046', 'AT-047', 'AT-048', 'AT-049', 'AT-050', 'AT-051', 'AT-052', 'AT-053', 'AT-056',
      'AT-057', 'AT-058', 'AT-059', 'AT-062', 'AT-067', 'AT-068', 'AT-069', 'AT-072', 'AT-073', 'AT-076', 'AT-077', 'AT-078', 'AT-080', 'AT-081', 'AT-084', 'AT-085', 'AT-086', 'AT-087',
    ]);
    const wp01Gate = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-01.json'), 'utf8'));
    const wp01PrimaryIds = wp01Gate.scenario_contracts.map((item: { scenario_id: string }) => item.scenario_id);
    const wp01 = inventory.scenarios.filter((scenario: { scenario_id: string }) => wp01PrimaryIds.includes(scenario.scenario_id));
    expect(wp01.every((scenario: { implementation_state: string; test_readiness: string }) => scenario.implementation_state === 'IMPLEMENTED' && scenario.test_readiness === 'EXECUTABLE')).toBe(true);
    expect(inventory.scenarios.filter((scenario: { scenario_id: string }) => ['AT-084', 'AT-085'].includes(scenario.scenario_id))
      .every((scenario: { implementation_state: string; test_readiness: string }) => scenario.implementation_state === 'IMPLEMENTED' && scenario.test_readiness === 'EXECUTABLE')).toBe(true);
    const wp02 = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-02');
    expect(wp02).toHaveLength(9);
    expect(wp02.filter((scenario: { test_readiness: string }) => scenario.test_readiness === 'EXECUTABLE')).toHaveLength(7);
    expect(wp02.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED')).toHaveLength(7);
    expect(wp02.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'NOT_IMPLEMENTED')).toHaveLength(2);
    const wp04 = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-04');
    expect(wp04).toHaveLength(12);
    expect(wp04.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED').map((scenario: { scenario_id: string }) => scenario.scenario_id)).toEqual(['AT-017', 'AT-018', 'AT-020', 'AT-024', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040', 'AT-086', 'AT-087']);
    expect(wp04.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'NOT_IMPLEMENTED').map((scenario: { scenario_id: string }) => scenario.scenario_id)).toEqual(['AT-016']);
    expect(wp04.filter((scenario: { test_readiness: string }) => scenario.test_readiness === 'EXECUTABLE').map((scenario: { scenario_id: string }) => scenario.scenario_id)).toEqual(['AT-017', 'AT-018', 'AT-020', 'AT-024', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040', 'AT-086', 'AT-087']);
    const laterWps = inventory.scenarios.filter((scenario: { work_package: string }) => !['WP-V5-00', 'WP-V5-01', 'WP-V5-02', 'WP-V5-03'].includes(scenario.work_package));
    expect(laterWps).toHaveLength(62);
    expect(laterWps.every((scenario: { scenario_id: string; work_package: string; implementation_state: string; test_readiness: string }) =>
      (scenario.work_package === 'WP-V5-04' && ['AT-017', 'AT-018', 'AT-020', 'AT-024', 'AT-036', 'AT-037', 'AT-038', 'AT-039', 'AT-040', 'AT-086', 'AT-087'].includes(scenario.scenario_id))
        || (scenario.work_package === 'WP-V5-05' && ['AT-044', 'AT-045', 'AT-046', 'AT-067', 'AT-068', 'AT-069', 'AT-080'].includes(scenario.scenario_id) && scenario.implementation_state === 'IMPLEMENTED' && scenario.test_readiness === 'EXECUTABLE')
        || (scenario.work_package === 'WP-V5-06' && ['AT-013', 'AT-048', 'AT-051', 'AT-052', 'AT-053', 'AT-072', 'AT-073', 'AT-076', 'AT-077'].includes(scenario.scenario_id) && scenario.implementation_state === 'IMPLEMENTED' && scenario.test_readiness === 'EXECUTABLE')
        || (scenario.implementation_state === 'NOT_IMPLEMENTED' && (scenario.work_package === 'WP-V5-04' || scenario.test_readiness === 'NOT_EXECUTABLE')))).toBe(true);
    const wp03 = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-03');
    expect(wp03).toHaveLength(8);
    expect(wp03.filter((scenario: { test_readiness: string }) => scenario.test_readiness === 'EXECUTABLE').map((scenario: { scenario_id: string }) => scenario.scenario_id)).toEqual(['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035']);
    expect(wp03.every((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED')).toBe(true);
    expect(inventory.scenarios.every((scenario: { result?: unknown }) => scenario.result === undefined)).toBe(true);
    expect(inventory.scenarios.find((scenario: { scenario_id: string }) => scenario.scenario_id === 'AT-019')?.work_package).toBe('WP-V5-08');
  });

  it('builds a deterministic inventory from the isolated V5 feature directory', () => {
    const built = buildV5AcceptanceInventory(root);
    const checkedIn = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    expect(built.scenarios).toEqual(checkedIn.scenarios);
    expect(built.feature_glob).toBe('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/features/**/*.feature');
  });

  it('rejects incomplete coverage, invalid paths and false implementation claims', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const duplicate = structuredClone(inventory);
    duplicate.scenarios[1].scenario_id = duplicate.scenarios[0].scenario_id;
    expect(() => validateV5AcceptanceInventory(duplicate, root)).toThrow(/duplicate/i);
    const missing = structuredClone(inventory);
    missing.scenarios.pop();
    expect(() => validateV5AcceptanceInventory(missing, root)).toThrow(/every scenario/i);
    const noCoverage = structuredClone(inventory);
    noCoverage.scenarios[0].covered_requirement_ids = [];
    expect(() => validateV5AcceptanceInventory(noCoverage, root)).toThrow(/covered requirement/i);
    const invalidPath = structuredClone(inventory);
    invalidPath.scenarios[0].feature_paths = ['features/02_identity_privacy_and_access.feature'];
    expect(() => validateV5AcceptanceInventory(invalidPath, root)).toThrow(/V5 feature path/i);
    const unimplemented = structuredClone(inventory);
    unimplemented.scenarios.find((scenario: { implementation_state: string }) => scenario.implementation_state !== 'IMPLEMENTED').implementation_state = 'IMPLEMENTED';
    expect(() => validateV5AcceptanceInventory(unimplemented, root)).toThrow(/implementation.state|step definition/i);
    const wip = structuredClone(inventory);
    wip.scenarios[0].tags.push('wip');
    expect(() => validateV5AcceptanceInventory(wip, root)).toThrow(/stale|@wip/i);
  });

  it('enforces the measured per-file and per-WP evidence budgets using actual bytes', () => {
    const underBudget = [{ path: 'evidence/v5/wp-v5-00/manifest/evidence.json', bytes: Buffer.from('{"ok":true}\n') }];
    expect(validateV5EvidenceEntries(underBudget).total_bytes).toBeGreaterThan(0);
    const tooLargeFile = [{ path: 'evidence/v5/wp-v5-00/manifest/large.md', bytes: Buffer.alloc(512 * 1024 + 1, 65) }];
    expect(() => validateV5EvidenceEntries(tooLargeFile)).toThrow(/512 KiB/i);
    const overBudget = Array.from({ length: 5 }, (_, index) => ({
      path: `evidence/v5/wp-v5-01/manifest/evidence-${index}.md`, bytes: Buffer.alloc(512 * 1024, 65),
    }));
    expect(() => validateV5EvidenceEntries(overBudget)).toThrow(/2 MiB/i);
  });

  it('rejects binary, unapproved, raw-log and credential-bearing evidence', () => {
    expect(() => validateV5EvidenceEntries([{ path: 'evidence/v5/wp-v5-00/a.zip', bytes: Buffer.from('zip') }])).toThrow(/not permitted|extension/i);
    expect(() => validateV5EvidenceEntries([{ path: 'evidence/v5/wp-v5-00/a.json', bytes: Buffer.from([0, 1, 2]) }])).toThrow(/UTF-8|binary/i);
    expect(() => validateV5EvidenceEntries([{ path: 'evidence/v5/wp-v5-00/a.raw.log', bytes: Buffer.from('raw') }])).toThrow(/raw|extension/i);
    expect(() => validateV5EvidenceEntries([{ path: 'evidence/v5/wp-v5-00/a.txt', bytes: Buffer.from('OPENBAO_TOKEN=secret-value') }])).toThrow(/credential|secret/i);
  });

  it('builds a V5-only Cucumber selection for exactly one work package', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const selection = buildV5CucumberArgs(inventory, 'WP-V5-00', 'artifacts/v5/wp-v5-00/cucumber-report.json');
    expect(selection.tag_expression).toContain('@AT-004');
    expect(selection.tag_expression).not.toContain('@AT-001');
    expect(selection.step_definition_paths).toEqual(['SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-00-operational-context.steps.ts']);
    expect(selection.args).toContain('--config');
    expect(selection.args).toContain('cucumber.v5.cjs');
    expect(selection.args.join(' ')).not.toContain('features/**/*.feature');
    expect(checkV5WorkPackageReadiness(inventory, 'WP-V5-00').ready).toBe(true);
  });

  it('accepts only a complete Cucumber JSON report where every selected scenario passed', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const selected = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-00');
    const report = [{ elements: selected.map((scenario: { scenario_id: string }) => ({
      tags: [{ name: `@${scenario.scenario_id}` }], steps: [{ result: { status: 'passed' } }],
    })) }];
    expect(validateV5CucumberReport(report, selected).passed_scenarios).toBe(selected.length);
    expect(() => validateV5CucumberReport(report.slice(0, 0), selected)).toThrow(/omitted|missing|not executed/i);
    const failed = structuredClone(report);
    failed[0].elements[0].steps[0].result.status = 'failed';
    expect(() => validateV5CucumberReport(failed, selected)).toThrow(/failed|not passed|did not pass/i);
  });

  it('accepts mapped Cucumber dry-run steps only as wiring evidence, never behavior evidence', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const selected = inventory.scenarios.filter((scenario: { scenario_id: string }) => scenario.scenario_id === 'AT-001');
    const report = [{ elements: [{ tags: [{ name: '@AT-001' }], steps: [{ result: { status: 'skipped' } }, { result: { status: 'skipped' } }] }] }];
    expect(validateV5CucumberDryRunReport(report, selected)).toMatchObject({ scenario_count: 1, step_count: 2, skipped_steps: 2, behavior_executed: false });
    const undefinedStep = structuredClone(report);
    undefinedStep[0].elements[0].steps[1].result.status = 'undefined';
    expect(() => validateV5CucumberDryRunReport(undefinedStep, selected)).toThrow(/undefined or invalid/);
  });

  it('reconciles WP-V5-00 scenario ownership separately from its primary QA card and fails closed', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-00.json'), 'utf8'));
    expect(manifest.primary_qa_card).toBe('A01');
    expect(manifest.scenario_contracts[0].owning_qa_card).toBe('C06');
    expect(validateV5WpStartManifest(manifest, { root, inventory }).selected.map((item: { scenario_id: string }) => item.scenario_id)).toEqual(['AT-004']);
    const readiness = assessV5WpStartReadiness(manifest, { root, inventory });
    expect(readiness.blockers.join('\n')).not.toMatch(/AT-004 has no executable step definitions/);
    expect(readiness.blockers.join('\n')).not.toMatch(/expected-red runner is not configured/);
  });

  it('verifies the hosted expected-red snapshot against the accepted pointer and report hashes', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-00.json'), 'utf8'));
    const verified = verifyV5HostedExpectedRedSnapshot(manifest, { root });
    expect(verified).toMatchObject({
      work_package: 'WP-V5-00',
      pointer_sha256: manifest.expected_red.accepted_evidence.pointer_sha256,
      report_sha256: manifest.expected_red.accepted_evidence.report_sha256,
      verified: true,
    });
    const tampered = structuredClone(manifest);
    tampered.expected_red.accepted_evidence.pointer_sha256 = '0'.repeat(64);
    expect(() => verifyV5HostedExpectedRedSnapshot(tampered, { root })).toThrow(/pointer does not match/i);
  });

  it('plans only hash-verified WP-V5-05 expected-red objects for seeding into the isolated CI bucket', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-05.json'), 'utf8'));
    const snapshotPath = path.join(root, manifest.durable_evidence.hosted_ci_snapshot);
    const pointer = JSON.parse(readFileSync(path.join(snapshotPath, 'evidence-pointer.json'), 'utf8'));
    const plan = buildV5HostedExpectedRedSeedPlan(manifest, { root });

    expect(plan).toHaveLength(4);
    expect(plan.map((item: { objectKey: string }) => item.objectKey)).toEqual([
      ...pointer.objects.map((item: { object_key: string }) => item.object_key),
      manifest.expected_red.accepted_evidence.pointer_object_key,
    ]);
    expect(plan.every((item: { bucket: string }) => item.bucket === 'symphony-v5-candidate-evidence')).toBe(true);
    expect(plan.at(-1)?.sha256).toBe(manifest.expected_red.accepted_evidence.pointer_sha256);
  });

  it('keeps WP-V5-01 full scope while selecting only AT-001 for the pre-change red candidate', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-01.json'), 'utf8'));
    expect(manifest.controlled_reentry_overlays).toEqual([{ manifest_path: 'tools/ci/re-entry-manifests/wp-v5-01-r001.json', scenario_ids: ['AT-084', 'AT-085'] }]);
    const primaryIds = manifest.scenario_contracts.map((item: { scenario_id: string }) => item.scenario_id);
    const allWpScenarios = inventory.scenarios.filter((item: { scenario_id: string }) => primaryIds.includes(item.scenario_id));
    const selection = buildV5CucumberArgs(inventory, 'WP-V5-01', 'artifacts/v5/wp-v5-01/cucumber-report.json', {
      expectedRed: true,
      scenarioIds: manifest.expected_red.scenario_ids,
    });
    expect(allWpScenarios).toHaveLength(21);
    expect(manifest.scenario_contracts.map((item: { scenario_id: string }) => item.scenario_id).sort())
      .toEqual(allWpScenarios.map((item: { scenario_id: string }) => item.scenario_id).sort());
    expect(resolveV5ExecutionScenarioIds(manifest, { expectedRed: true })).toEqual(primaryIds);
    expect(resolveV5ExecutionScenarioIds(manifest)).toHaveLength(23);
    expect(resolveV5ExecutionScenarioIds(manifest)).toEqual(expect.arrayContaining(['AT-084', 'AT-085']));
    expect(selection.tag_expression).toContain('@AT-001');
    expect(selection.tag_expression).not.toContain('@AT-002');
    expect(checkV5WorkPackageReadiness(inventory, 'WP-V5-01', { expectedRed: true, scenarioIds: ['AT-001'] }))
      .toMatchObject({ ready: true, scenario_ids: ['AT-001'], blockers: [] });
  });

  it('keeps WP-V5-01 in implementation mode after its accepted exit', () => {
    const wp01 = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-01.json'), 'utf8'));
    const wp00 = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-00.json'), 'utf8'));
    expect(v5WpPostGateMode({ ...wp01, implementation_status: 'NOT_STARTED' })).toBe('preflight');
    expect(v5WpPostGateMode(wp01)).toBe('implementation');
    expect(v5WpPostGateMode({ ...wp01, implementation_status: 'IN_PROGRESS' })).toBe('implementation');
    expect(v5WpPostGateMode({ ...wp01, implementation_status: 'IMPLEMENTED' })).toBe('implementation');
    expect(v5WpPostGateMode(wp00)).toBe('implementation');
    expect(() => v5WpPostGateMode({ ...wp01, implementation_status: 'UNKNOWN' })).toThrow(/implementation_status/);
    const incompleteInventory = JSON.parse(readFileSync(path.join(root, wp01.inventory_path), 'utf8'));
    incompleteInventory.scenarios.find((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-01').implementation_state = 'NOT_IMPLEMENTED';
    expect(() => validateV5WpStartManifest({ ...wp01, implementation_status: 'IMPLEMENTED' }, { root, inventory: incompleteInventory }))
      .toThrow(/implementation_state is stale/);
  });

  it('tracks WP-V5-02 accepted implementation separately from its expected-red start evidence', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-02.json'), 'utf8'));
    const inventory = JSON.parse(readFileSync(path.join(root, manifest.inventory_path), 'utf8'));
    const selected = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-02');
    expect(manifest.implementation_status).toBe('IMPLEMENTED');
    expect(manifest.expected_red.scenario_ids).toEqual(['AT-078']);
    expect(selected).toHaveLength(9);
    expect(selected.filter((scenario: { test_readiness: string }) => scenario.test_readiness === 'EXECUTABLE')).toHaveLength(7);
    expect(selected.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED')).toHaveLength(7);
    expect(selected.filter((scenario: { implementation_state: string }) => scenario.implementation_state === 'NOT_IMPLEMENTED')).toHaveLength(2);
  });

  it('preserves WP-V5-03 expected-red start evidence and validates its completed implementation inventory', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-03.json'), 'utf8'));
    const inventory = JSON.parse(readFileSync(path.join(root, manifest.inventory_path), 'utf8'));
    const reconciliation = JSON.parse(readFileSync(path.join(root, manifest.scope_reconciliation_path), 'utf8'));
    const selected = inventory.scenarios.filter((scenario: { work_package: string }) => scenario.work_package === 'WP-V5-03');
    expect(manifest.status).toBe('EXPECTED_RED_ACCEPTED');
    expect(manifest.implementation_status).toBe('IMPLEMENTED');
    expect(manifest.expected_red.scenario_ids).toEqual(['AT-010']);
    expect(manifest.expected_red.accepted_evidence.status).toBe('EXPECTED_RED');
    expect(manifest.durable_evidence.hosted_ci_snapshot).toBe('tools/ci/fixtures/v5/wp-v5-03/expected-red');
    expect(manifest.primary_scenario_ids).toEqual(['AT-009', 'AT-010', 'AT-012', 'AT-026', 'AT-032', 'AT-033', 'AT-034', 'AT-035']);
    expect(selected.filter((scenario: { test_readiness: string }) => scenario.test_readiness === 'EXECUTABLE').map((scenario: { scenario_id: string }) => scenario.scenario_id)).toEqual(manifest.primary_scenario_ids);
    expect(selected.every((scenario: { implementation_state: string }) => scenario.implementation_state === 'IMPLEMENTED')).toBe(true);
    expect(reconciliation.status).toBe('DEVELOPMENT_EXIT_ACCEPTED');
    expect(reconciliation.scenario_reconciliation.every((scenario: { status: string }) => scenario.status === 'DEVELOPMENT_EXIT_ACCEPTED')).toBe(true);
    expect(reconciliation.composite_slices.every((scenario: { wp_v5_03_slice_status: string }) => scenario.wp_v5_03_slice_status === 'DEVELOPMENT_EXIT_ACCEPTED')).toBe(true);
    expect(validateV5WpStartManifest(manifest, { root, inventory }).selected).toHaveLength(8);
    expect(verifyV5HostedExpectedRedSnapshot(manifest, { root }).verified).toBe(true);
    expect(checkV5WorkPackageReadiness(inventory, 'WP-V5-03', { scenarioIds: manifest.primary_scenario_ids }).ready).toBe(true);
  });

  it('accounts for the owner-approved AT-016 deferral without claiming the scenario passed', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-04.json'), 'utf8'));
    const inventory = JSON.parse(readFileSync(path.join(root, manifest.inventory_path), 'utf8'));
    const exception = manifest.owner_approved_exceptions[0];
    expect(exception).toMatchObject({ scenario_id: 'AT-016', disposition: 'DEFERRED_TO_SUCCESSOR_WP',
      assigned_work_package: 'WP-V5-07', carry_forward_id: 'CF-EG-09', review_required: true });
    expect(validateV5WpStartManifest(manifest, { root, inventory }).selected).toHaveLength(10);
    const runIds = resolveV5ExecutionScenarioIds(manifest);
    expect(runIds).toHaveLength(11);
    expect(runIds).not.toContain('AT-016');
    expect(runIds).toContain('AT-086');
    expect(runIds).toContain('AT-087');
    expect(checkV5WorkPackageReadiness(inventory, 'WP-V5-04', { scenarioIds: runIds }).ready).toBe(true);
    const invalid = structuredClone(manifest);
    invalid.owner_approved_exceptions[0].assigned_work_package = 'WP-V5-04';
    expect(() => validateV5WpStartManifest(invalid, { root, inventory })).toThrow(/must be assigned to WP-V5-07/);
  });

  it('rejects a WP start manifest that reassigns scenario ownership or omits selected scenarios', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests/v5-wp-00.json'), 'utf8'));
    const reassigned = structuredClone(manifest);
    reassigned.scenario_contracts[0].owning_qa_card = 'A01';
    expect(() => validateV5WpStartManifest(reassigned, { root, inventory })).toThrow(/QA owner disagrees/);
    const omitted = structuredClone(manifest);
    omitted.scenario_contracts = [];
    expect(() => validateV5WpStartManifest(omitted, { root, inventory })).toThrow(/scenario IDs must exactly match/);
    const misownedSupport = structuredClone(manifest);
    misownedSupport.supporting_scenarios[0].work_package = 'WP-V5-00';
    expect(() => validateV5WpStartManifest(misownedSupport, { root, inventory })).toThrow(/supporting WP disagrees/);
  });

  it('layers a controlled re-entry over an immutable prior exit with a separate evidence namespace', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const source = inventory.scenarios.find((scenario: { scenario_id: string }) => scenario.scenario_id === 'AT-001');
    const testOnlyInventory = { ...inventory, scenarios: [{ ...source, implementation_state: 'NOT_IMPLEMENTED' }] };
    const manifest = {
      schema_version: 1,
      reentry_id: 'R001',
      work_package: 'WP-V5-01',
      status: 'READY_FOR_EXPECTED_RED',
      branch_pattern: '^(?:feature|codex)/phase2/wp-v5-01-[a-z0-9]+(?:-[a-z0-9]+)*$',
      authorization_reference: 'docs/agent-bootstrap/v5-reconciliation/OWNER-DISPOSITION-REQUEST.md',
      base_sha: '1'.repeat(40),
      prior_exit: { disposition: 'ACCEPTED', candidate_sha: '2'.repeat(40), decision_path: 'evidence/v5/wp-v5-01/candidate/exit-decision.md', approved_exception_ids: [] as string[] },
      inventory_path: 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json',
      scenario_ids: ['AT-001'],
      expected_red: { mode: 'assertion_failure', scenario_ids: ['AT-001'], signature: 'AT-001: expected new re-entry behavior', test_only_runner: 'tools/ci/run_v5_expected_red.mjs' },
      regression_commands: ['npm run verify:v5:wp01-scope', 'npm run test:phase-routing'],
      durable_evidence: { provider: 'SeaweedFS', provider_status: 'DEVELOPMENT_LOCAL' },
      candidate_paths: ['tools/ci/v5-controlled-reentry.mjs'],
      preserved_untracked_paths: ['Prototype-Remediation-Directive-v1.1', 'Prototype-V5-Stakeholder-Competitor-Reconciled', 'Web-design'],
      evidence_namespace: 'evidence/v5/wp-v5-01/re-entry/r001',
      artifact_namespace: 'artifacts/v5/wp-v5-01/re-entry/r001',
    };
    expect(validateV5ReentryManifest(manifest, { root, inventory: testOnlyInventory })).toMatchObject({
      work_package: 'WP-V5-01', reentry_id: 'R001', status: 'READY_FOR_EXPECTED_RED', scenario_ids: ['AT-001'],
    });
    const paths = v5ReentryEvidencePaths(manifest);
    expect(paths.evidencePointer).toBe('evidence/v5/wp-v5-01/re-entry/r001/expected-red/evidence-pointer.json');
    expect(paths.pointer).toBe('artifacts/v5/wp-v5-01/re-entry/r001/expected-red/evidence-pointer.json');
    expect(paths.pointer).not.toContain('/wp-v5-01/expected-red/');
    const priorAcceptedWithException = structuredClone(manifest);
    priorAcceptedWithException.prior_exit = {
      ...priorAcceptedWithException.prior_exit,
      disposition: 'ACCEPTED_WITH_APPROVED_EXCEPTIONS',
      approved_exception_ids: ['AT-016'],
    };
    expect(validateV5ReentryManifest(priorAcceptedWithException, { root, inventory: testOnlyInventory }).prior_exit_sha).toBe('2'.repeat(40));
  });

  it('rejects re-entry that changes primary WP ownership or points back into historical evidence', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const scenario = inventory.scenarios.find((item: { scenario_id: string }) => item.scenario_id === 'AT-001');
    const testOnlyInventory = { ...inventory, scenarios: [{ ...scenario, implementation_state: 'NOT_IMPLEMENTED' }] };
    const manifest = {
      schema_version: 1, reentry_id: 'R001', work_package: 'WP-V5-01', status: 'READY_FOR_EXPECTED_RED',
      branch_pattern: '^feature/phase2/wp-v5-01-remediation$',
      authorization_reference: 'docs/agent-bootstrap/v5-reconciliation/OWNER-DISPOSITION-REQUEST.md',
      base_sha: '1'.repeat(40),
      prior_exit: { disposition: 'ACCEPTED', candidate_sha: '2'.repeat(40), decision_path: 'evidence/v5/wp-v5-01/candidate/exit-decision.md' },
      inventory_path: 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json',
      scenario_ids: ['AT-001'],
      expected_red: { mode: 'assertion_failure', scenario_ids: ['AT-001'], signature: 'expected', test_only_runner: 'tools/ci/run_v5_expected_red.mjs' },
      regression_commands: ['npm run verify:v5:wp01-scope'], durable_evidence: { provider: 'SeaweedFS', provider_status: 'DEVELOPMENT_LOCAL' },
      candidate_paths: ['tools/ci/v5-controlled-reentry.mjs'], preserved_untracked_paths: [],
      evidence_namespace: 'evidence/v5/wp-v5-01/expected-red', artifact_namespace: 'artifacts/v5/wp-v5-01/expected-red',
    };
    expect(() => validateV5ReentryManifest(manifest, { root, inventory: testOnlyInventory })).toThrow(/unique to its WP and Rnnn cycle/);
    const reassigned = structuredClone(manifest);
    reassigned.evidence_namespace = 'evidence/v5/wp-v5-01/re-entry/r001';
    reassigned.artifact_namespace = 'artifacts/v5/wp-v5-01/re-entry/r001';
    reassigned.scenario_ids = ['AT-078'];
    reassigned.expected_red.scenario_ids = ['AT-078'];
    const crossWpInventory = { ...inventory, scenarios: inventory.scenarios.filter((item: { scenario_id: string }) => item.scenario_id === 'AT-078') };
    expect(() => validateV5ReentryManifest(reassigned, { root, inventory: crossWpInventory })).toThrow(/changed primary WP ownership/);
  });

  it('rejects edits and reordering in the canonical decision history chain', () => {
    const trackerRoot = path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5');
    const events = readFileSync(path.join(trackerRoot, 'decision-tracker-history.jsonl'), 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
    expect(events).toHaveLength(56);
    expect(validateDecisionHistory(events).event_count).toBe(56);
    expect(validateDecisionTracker({ root }).decision_count).toBe(55);
    const edited = structuredClone(events);
    edited[0].payload.current_status = 'APPROVED';
    expect(() => validateDecisionHistory(edited)).toThrow(/payload does not match|hash does not verify/i);
    const reordered = structuredClone(events);
    [reordered[0], reordered[1]] = [reordered[1], reordered[0]];
    expect(() => validateDecisionHistory(reordered)).toThrow(/sequence must be contiguous|chain is broken/i);
  });

  it('imports decision disposition from each exact canonical register row', () => {
    const register = readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md'), 'utf8');
    const entries = extractCanonicalDecisionEntries(register);
    expect(entries).toHaveLength(55);
    expect(entries.find((item: { source_id: string }) => item.source_id === 'PB-01')?.source_line).toMatch(/^\| PB-01 \|/);
    expect(entries.find((item: { source_id: string }) => item.source_id === 'PB-02')?.source_line).toContain('PB-02 — CLOSED');
    expect(entries.find((item: { source_id: string }) => item.source_id === 'ADR-V5-001')?.source_line).toMatch(/^\| ADR-V5-001 \|/);
  });

  it('keeps the evidence-governance carry-forward assessment visible in the serial WP process', () => {
    const implementation = path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation');
    const assessmentPath = 'AT_Review_and_Carry-Forwards/SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md';
    const assessment = readFileSync(path.join(implementation, assessmentPath), 'utf8');
    const register = readFileSync(path.join(implementation, 'AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md'), 'utf8');
    const wp04 = readFileSync(path.join(implementation, 'V5/work-packages/wp-v5-04-evidence-and-assurance.md'), 'utf8');
    const sequenceReadme = readFileSync(path.join(implementation, 'V5/README.md'), 'utf8');

    expect(register).toContain('SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md');
    expect(register).toMatch(/WP-V5-04 R001 is `ACCEPTED` on frozen candidate/i);
    expect(register).toMatch(/broader assessment remains proposed outside those recorded dispositions/i);
    expect(wp04).toContain('CF-EG-01 through CF-EG-06');
    expect(wp04).toContain('SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md');
    expect(sequenceReadme).toContain('SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md');
    for (const id of ['CF-EG-01', 'CF-EG-02', 'CF-EG-03', 'CF-EG-04', 'CF-EG-05', 'CF-EG-06', 'CF-EG-07', 'CF-EG-08']) {
      expect(assessment, `${id} must exist in the assessment`).toContain(id);
      expect(register, `${id} must be routed in the register`).toContain(id);
    }
  });
});
