import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { finalizeV5ExpectedRed } from './v5-expected-red-finalizer.mjs';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';
import { runV5WorkPackage } from './v5-bdd-runner.mjs';
import { verifyDevelopmentEvidenceStore } from './v5-s3-evidence-store.mjs';

const root = process.cwd();
const wpId = process.argv[2] ?? process.env.V5_WP_ID;
assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A single valid V5 work package is required.');
const manifestPath = path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
assert.ok(existsSync(manifestPath), `No V5 start manifest exists for ${wpId}.`);
const manifest = JSON.parse(await (await import('node:fs/promises')).readFile(manifestPath, 'utf8'));
validateV5WpStartManifest(manifest, { root });
assert.equal(manifest.status, 'READY_FOR_EXPECTED_RED', `${wpId} manifest is not ready for expected-red execution.`);
assert.ok(manifest.expected_red.test_only_runner, 'Manifest does not name a test-only expected-red runner.');
await verifyDevelopmentEvidenceStore();

function candidateIdentity() {
  const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: root, encoding: 'utf8' }).trim();
  if (!status) return { sha: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), kind: 'git_commit' };
  const paths = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'buffer' })
    .toString('utf8').split('\0').filter(Boolean).sort();
  const candidateHash = createHash('sha256');
  for (const relativePath of paths) {
    candidateHash.update(relativePath.replaceAll('\\', '/'));
    candidateHash.update('\0');
    if (!existsSync(path.join(root, relativePath))) {
      candidateHash.update('<deleted>\0');
      continue;
    }
    const bytes = readFileSync(path.join(root, relativePath));
    candidateHash.update(String(bytes.length));
    candidateHash.update('\0');
    candidateHash.update(createHash('sha256').update(bytes).digest('hex'));
    candidateHash.update('\0');
  }
  return { sha: candidateHash.digest('hex'), kind: 'working_tree_sha256' };
}
const candidate = candidateIdentity();

const reportPath = `artifacts/v5/bdd/${wpId}/cucumber-report.json`;
let run;
let runnerError;
try {
  run = await runV5WorkPackage({ root, wpId, reportPath, expectedRed: true, scenarioIds: manifest.expected_red.scenario_ids ?? manifest.scenario_contracts.map((item) => item.scenario_id) });
} catch (error) {
  runnerError = error?.message ?? String(error);
  const reportAbs = path.join(root, reportPath);
  mkdirSync(path.dirname(reportAbs), { recursive: true });
  writeFileSync(reportAbs, `${JSON.stringify({ schema_version: 1, status: 'RUNNER_ERROR', reason: runnerError }, null, 2)}\n`);
  run = { exit_code: 1, status: 'RUNNER_ERROR' };
}
const baseSha = process.env.V5_BASE_SHA ?? execFileSync('git', ['merge-base', 'origin/main', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const testOnlySha = process.env.V5_TEST_ONLY_SHA ?? candidate.sha;
const testOnlyShaKind = process.env.V5_TEST_ONLY_SHA_KIND ?? candidate.kind;
const finalizer = await finalizeV5ExpectedRed({
  wpId,
  reportPath,
  baseSha,
  testOnlySha,
  testOnlyShaKind,
  command: `node tools/ci/run_v5_expected_red.mjs ${wpId}`,
  runnerError,
  root,
});
if (run.exit_code !== 0 && finalizer.accepted) {
  console.error('Expected-red evidence passed its declared signature despite the Cucumber runner exit code.');
}
process.exitCode = finalizer.exit_code;
