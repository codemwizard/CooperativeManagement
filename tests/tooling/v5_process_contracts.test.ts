import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildV5AcceptanceInventory, validateV5AcceptanceInventory } from '../../tools/ci/v5-acceptance-inventory.mjs';
import { validateV5EvidenceEntries } from '../../tools/ci/v5-evidence-policy.mjs';
import { buildV5CucumberArgs, checkV5WorkPackageReadiness, validateV5CucumberReport } from '../../tools/ci/v5-bdd-runner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('V5 process acceptance inventory', () => {
  it('accounts for every planning scenario without claiming implementation or execution', () => {
    const inventory = JSON.parse(readFileSync(path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json'), 'utf8'));
    const validated = validateV5AcceptanceInventory(inventory, root);
    expect(validated.scenario_count).toBeGreaterThan(90);
    expect(validated.scenario_count).toBe(inventory.scenarios.length);
    expect(inventory.scenarios.every((scenario: { implementation_state: string; result?: unknown }) => scenario.implementation_state === 'NOT_IMPLEMENTED' && scenario.result === undefined)).toBe(true);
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
    unimplemented.scenarios[0].implementation_state = 'IMPLEMENTED';
    expect(() => validateV5AcceptanceInventory(unimplemented, root)).toThrow(/cannot be executable|step definition/i);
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
    expect(selection.step_definition_paths).toEqual([]);
    expect(selection.args).toContain('--config');
    expect(selection.args).toContain('cucumber.v5.cjs');
    expect(selection.args.join(' ')).not.toContain('features/**/*.feature');
    expect(checkV5WorkPackageReadiness(inventory, 'WP-V5-00').ready).toBe(false);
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
});
