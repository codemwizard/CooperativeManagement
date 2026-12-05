import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

/** Resolve the installed Cucumber CLI without relying on an unexported package subpath. */
export function resolveCucumberCli(root) {
  const require = createRequire(resolve(root, 'package.json'));
  const packageEntry = require.resolve('@cucumber/cucumber');
  const cli = resolve(dirname(dirname(packageEntry)), 'bin', 'cucumber.js');
  if (!existsSync(cli)) throw new Error('Installed @cucumber/cucumber package has no bin/cucumber.js');
  return cli;
}

/** Build a non-overwriting, candidate- and run-specific WP3.2 BDD evidence directory. */
export function candidateBddEvidenceDirectory(root, workPackage, candidateSha, startedAt) {
  if (!/^wp\d+\.\d+$/.test(workPackage)) throw new TypeError('BDD evidence requires a work-package ID');
  if (!/^[0-9a-f]{40}$/i.test(candidateSha)) throw new TypeError('BDD evidence requires a full candidate SHA');
  const time = new Date(startedAt);
  if (!Number.isFinite(time.getTime()) || time.toISOString() !== startedAt) {
    throw new TypeError('WP3.2 evidence requires a canonical ISO timestamp');
  }
  const runId = startedAt.replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '$1Z');
  const evidence = resolve(root, 'evidence', 'phase1', 'remediation', workPackage, 'candidates', candidateSha.toLowerCase(), 'runs', runId, 'live-bdd');
  const rel = relative(resolve(root), evidence);
  if (isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) {
    throw new TypeError('WP3.2 evidence directory escaped the repository root');
  }
  return evidence;
}
