import { describe, expect, it } from 'vitest';
import { wp32CucumberCli, wp32EvidenceDirectory } from '../../tools/wp3_2_bdd_evidence_path.mjs';
import { posix } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

describe('WP3.2 BDD evidence path', () => {
  const root = 'C:/candidate';
  const candidate = 'b85ea7145dd8c42b5cd9d9473aa33b6a86a8723b';

  it('keeps each candidate run in a unique path instead of replacing historical live-BDD output', () => {
    const first = posix.normalize(wp32EvidenceDirectory(root, candidate, '2026-11-26T07:00:00.123Z').replaceAll('\\', '/'));
    const second = posix.normalize(wp32EvidenceDirectory(root, candidate, '2026-11-26T07:00:01.456Z').replaceAll('\\', '/'));

    expect(first).toContain(`wp3.2/candidates/${candidate}/runs/20261126T070000123Z/live-bdd`);
    expect(second).toContain(`wp3.2/candidates/${candidate}/runs/20261126T070001456Z/live-bdd`);
    expect(first).not.toBe(second);
  });

  it('rejects missing or malformed candidate evidence identity', () => {
    expect(() => wp32EvidenceDirectory(root, 'not-a-sha', '2026-11-26T07:00:00.123Z')).toThrow(/candidate SHA/i);
    expect(() => wp32EvidenceDirectory(root, candidate, 'not-a-timestamp')).toThrow(/timestamp/i);
  });

  it('resolves the installed Cucumber CLI through the package entry when a deep import is not exported', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const cli = wp32CucumberCli(repositoryRoot);
    expect(cli.replaceAll('\\', '/')).toContain('/node_modules/@cucumber/cucumber/bin/cucumber.js');
    expect(existsSync(cli)).toBe(true);
  });

  it('runs mapped consent scenarios on the live profile without importing simulated consent steps', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const config = readFileSync(`${repositoryRoot}/cucumber.cjs`, 'utf8');
    const profile = config.slice(config.indexOf('wp32:'), config.indexOf('wp31:'));
    expect(profile).toContain('@BDD-PRV-001');
    expect(profile).toContain('@BDD-PRV-002');
    expect(profile).toContain('@BDD-PRV-003');
    expect(profile).toContain('@BDD-PRV-004');
    expect(profile).not.toContain('auth-steps.ts');
  });
});
