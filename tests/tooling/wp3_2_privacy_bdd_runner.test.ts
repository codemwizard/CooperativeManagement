import { describe, expect, it } from 'vitest';
import { resolveCucumberCli, candidateBddEvidenceDirectory } from '../../tools/wp3_2_bdd_evidence_path.mjs';
import { posix } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

describe('WP3.2 BDD evidence path', () => {
  const root = 'C:/candidate';
  const candidate = 'b85ea7145dd8c42b5cd9d9473aa33b6a86a8723b';

  it('keeps each candidate run in a unique path instead of replacing historical live-BDD output', () => {
    const first = posix.normalize(candidateBddEvidenceDirectory(root, 'wp3.2', candidate, '2026-11-26T07:00:00.123Z').replaceAll('\\', '/'));
    const second = posix.normalize(candidateBddEvidenceDirectory(root, 'wp3.2', candidate, '2026-11-26T07:00:01.456Z').replaceAll('\\', '/'));

    expect(first).toContain(`wp3.2/candidates/${candidate}/runs/20261126T070000123Z/live-bdd`);
    expect(second).toContain(`wp3.2/candidates/${candidate}/runs/20261126T070001456Z/live-bdd`);
    expect(first).not.toBe(second);
  });

  it('rejects missing or malformed candidate evidence identity', () => {
    expect(() => candidateBddEvidenceDirectory(root, 'wp3.2', 'not-a-sha', '2026-11-26T07:00:00.123Z')).toThrow(/candidate SHA/i);
    expect(() => candidateBddEvidenceDirectory(root, 'wp3.2', candidate, 'not-a-timestamp')).toThrow(/timestamp/i);
  });

  it('resolves the installed Cucumber CLI through the package entry when a deep import is not exported', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const cli = resolveCucumberCli(repositoryRoot);
    expect(cli.replaceAll('\\', '/')).toContain('/node_modules/@cucumber/cucumber/bin/cucumber.js');
    expect(existsSync(cli)).toBe(true);
  });

  it('runs mapped WP3.2 identifier scenarios without importing simulated privacy steps', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const config = readFileSync(`${repositoryRoot}/cucumber.cjs`, 'utf8');
    const profile = config.slice(config.indexOf('wp32:'), config.indexOf('wp31:'));
    expect(profile).toContain('@BDD-PRV-001');
    expect(profile).toContain('@BDD-PRV-002');
    expect(profile).toContain('@BDD-PRV-003');
    expect(profile).toContain('@BDD-PRV-004');
    expect(profile).not.toContain('auth-steps.ts');
    expect(profile).not.toContain('privacy-steps.ts');
  });

  it('maps the WP3.1 API scenario to the live privacy step definitions', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const config = readFileSync(`${repositoryRoot}/cucumber.cjs`, 'utf8');
    const profile = config.slice(config.indexOf('wp31:'), config.indexOf('\n  },', config.indexOf('wp31:')));
    expect(profile).toContain('@BDD-PRV-006');
    expect(profile).toContain('@BDD-PRV-009');
    expect(profile).not.toContain('auth-steps.ts');
    expect(profile).not.toContain('privacy-steps.ts');
    expect(profile).toContain('tools/wp3_2-privacy-live-steps.ts');
  });

  it('maps WP3.4 to its live retention steps and shared cross-platform OpenBao fixture', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const config = readFileSync(`${repositoryRoot}/cucumber.cjs`, 'utf8');
    const profile = config.slice(config.indexOf('wp34:'), config.indexOf('\n  },', config.indexOf('wp34:')));
    const steps = readFileSync(`${repositoryRoot}/tools/wp3_2-privacy-live-steps.ts`, 'utf8');
    expect(profile).toContain('@BDD-PRV-007');
    expect(profile).toContain('tools/wp3_2-privacy-live-steps.ts');
    expect(profile).toContain('packages/testkit/src/step-definitions/wp3_4-privacy-live-steps.ts');
    expect(steps).toContain("from './test-openbao.mjs'");
    expect(steps).not.toContain("C:\\\\OpenBao\\\\2.7.3\\\\bao.exe");
  });

  it('keeps WP3.1 candidate BDD evidence unique and resolves the installed Cucumber CLI', () => {
    const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
    const runner = readFileSync(`${repositoryRoot}/tools/run_wp3_1_privacy_bdd.mjs`, 'utf8');
    const one = candidateBddEvidenceDirectory(root, 'wp3.1', candidate, '2026-11-26T07:00:00.123Z');
    const two = candidateBddEvidenceDirectory(root, 'wp3.1', candidate, '2026-11-26T07:00:01.456Z');
    expect(one).not.toBe(two);
    expect(runner).toContain('candidateBddEvidenceDirectory');
    expect(runner).toContain('resolveCucumberCli');
    expect(runner).toContain("'--tags', '@BDD-PRV-006'");
  });
});
