import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { candidateBddEvidenceDirectory, resolveCucumberCli } from './wp3_2_bdd_evidence_path.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
const head = git(['rev-parse', 'HEAD']);
if (head.status !== 0) throw new Error('Could not identify the WP3.1 BDD candidate SHA');
const status = git(['status', '--porcelain']);
const candidateSha = head.stdout.trim();
const startedAt = new Date().toISOString();
const evidence = candidateBddEvidenceDirectory(root, 'wp3.1', candidateSha, startedAt);
mkdirSync(evidence, { recursive: true });
const reportPath = resolve(evidence, 'cucumber-report.json');
const child = spawnSync(process.execPath, [
  '--import=tsx', resolveCucumberCli(root), '--config', 'cucumber.cjs',
  '--profile', 'wp31', '--format', `json:${relative(root, reportPath).split(sep).join('/')}`,
  '--tags', '@BDD-PRV-006',
], {
  cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  env: {
    ...process.env, DATA_MODE: 'test', APP_ENV: 'test', RUNTIME_PROFILE: 'test', NODE_ENV: 'test',
    NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' '),
  },
});
const finishedAt = new Date().toISOString();
writeFileSync(resolve(evidence, 'stdout.log'), child.stdout ?? '', 'utf8');
writeFileSync(resolve(evidence, 'stderr.log'), child.stderr ?? '', 'utf8');
const summary = {
  task_id: 'REM-WP3.1',
  scenario_id: 'BDD-PRV-006',
  command: 'node --import=tsx node_modules/@cucumber/cucumber/bin/cucumber.js --config cucumber.cjs --profile wp31',
  started_at: startedAt, finished_at: finishedAt,
  exit_code: child.status ?? (child.error ? 1 : 0),
  candidate_head_sha: head.stdout?.trim() ?? null,
  worktree_dirty_at_start: Boolean(status.stdout?.trim()),
  evidence_directory: relative(root, evidence).split(sep).join('/'),
  output_error: child.error?.message ?? null,
  cucumber_report_present: (() => { try { readFileSync(reportPath); return true; } catch { return false; } })(),
};
writeFileSync(resolve(evidence, 'execution-summary.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
if (child.stdout) process.stdout.write(child.stdout);
if (child.stderr) process.stderr.write(child.stderr);
if (child.error) console.error(`WP3.1 BDD runner failed to start: ${child.error.message}`);
process.exitCode = summary.exit_code;
