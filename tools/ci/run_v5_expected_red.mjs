import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { finalizeV5ExpectedRed } from './v5-expected-red-finalizer.mjs';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';
import { runV5WorkPackage } from './v5-bdd-runner.mjs';
import { verifyDevelopmentEvidenceStore } from './v5-s3-evidence-store.mjs';
import { resolveV5ReentryManifestPath, validateV5ReentryManifest, v5ReentryEvidencePaths } from './v5-controlled-reentry.mjs';
import { parseGitPorcelainPaths } from './git-status-paths.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const wpId = args[0] ?? process.env.V5_WP_ID;
assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A single valid V5 work package is required.');
let suppliedManifestPath;
for (let index = 1; index < args.length; index += 1) {
  if (args[index] === '--reentry-manifest') {
    assert.ok(!suppliedManifestPath, 'Only one re-entry manifest may be supplied.');
    suppliedManifestPath = args[index + 1];
    assert.ok(suppliedManifestPath && !suppliedManifestPath.startsWith('-'), '--reentry-manifest requires a path.');
    index += 1;
  } else {
    throw new Error(`Unsupported expected-red option: ${args[index]}`);
  }
}
const manifestPath = suppliedManifestPath
  ? resolveV5ReentryManifestPath(root, suppliedManifestPath)
  : path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
assert.ok(existsSync(manifestPath), `No V5 start manifest exists for ${wpId}.`);
const manifest = JSON.parse(await (await import('node:fs/promises')).readFile(manifestPath, 'utf8'));
if (suppliedManifestPath) {
  validateV5ReentryManifest(manifest, { root });
  assert.equal(manifest.work_package, wpId, 'Controlled re-entry manifest names a different work package.');
  const sourceBranch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME
    || execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).trim();
  assert.match(sourceBranch, new RegExp(manifest.branch_pattern), `Source branch ${sourceBranch} does not select ${wpId} re-entry.`);
} else {
  validateV5WpStartManifest(manifest, { root });
}
assert.equal(manifest.status, 'READY_FOR_EXPECTED_RED', `${wpId} manifest is not ready for expected-red execution.`);
assert.ok(manifest.expected_red.test_only_runner, 'Manifest does not name a test-only expected-red runner.');
assert.notEqual(manifest.expected_red.invalidated_by_implementation, true,
  `${wpId} expected-red baseline was invalidated by implementation and must not be rerun as an expected-red gate.`);
await verifyDevelopmentEvidenceStore();

function candidateIdentity(reentryManifest) {
  if (reentryManifest) {
    const allowedFiles = new Set(reentryManifest.candidate_paths);
    const allowedPreserved = reentryManifest.preserved_untracked_paths ?? [];
    assert.ok(allowedFiles.size > 0, 'Controlled re-entry manifest must list the exact test-only candidate paths.');
    const changed = parseGitPorcelainPaths(execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], { cwd: root, encoding: 'utf8' }));
    const unexpected = changed.filter((relativePath) => !allowedFiles.has(relativePath)
      && !allowedPreserved.some((preserved) => relativePath === preserved || relativePath.startsWith(`${preserved.replace(/\/$/, '')}/`)));
    assert.deepEqual(unexpected, [], `Controlled re-entry candidate has unaccounted worktree changes: ${unexpected.join(', ')}`);
    const candidateHash = createHash('sha256');
    candidateHash.update(reentryManifest.base_sha);
    candidateHash.update('\0');
    for (const relativePath of [...allowedFiles].sort()) {
      const absolute = path.resolve(root, relativePath);
      assert.ok(absolute.startsWith(`${root}${path.sep}`), `Test-only candidate path escapes repository: ${relativePath}`);
      assert.ok(existsSync(absolute), `Test-only candidate path is missing: ${relativePath}`);
      const bytes = readFileSync(absolute);
      candidateHash.update(relativePath);
      candidateHash.update('\0');
      candidateHash.update(String(bytes.length));
      candidateHash.update('\0');
      candidateHash.update(createHash('sha256').update(bytes).digest('hex'));
      candidateHash.update('\0');
    }
    return { sha: candidateHash.digest('hex'), kind: 'working_tree_sha256' };
  }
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
const candidate = candidateIdentity(suppliedManifestPath ? manifest : null);
const reentryPaths = suppliedManifestPath ? v5ReentryEvidencePaths(manifest) : null;
const reportPath = reentryPaths?.report ?? `artifacts/v5/bdd/${wpId}/cucumber-report.json`;
let run;
let runnerError;
try {
  run = await runV5WorkPackage({ root, wpId, inventoryPath: manifest.inventory_path,
    manifestPath: suppliedManifestPath, reportPath, expectedRed: true,
    scenarioIds: manifest.expected_red.scenario_ids ?? manifest.scenario_contracts.map((item) => item.scenario_id) });
} catch (error) {
  runnerError = error?.message ?? String(error);
  const reportAbs = path.join(root, reportPath);
  mkdirSync(path.dirname(reportAbs), { recursive: true });
  writeFileSync(reportAbs, `${JSON.stringify({ schema_version: 1, status: 'RUNNER_ERROR', reason: runnerError }, null, 2)}\n`);
  run = { exit_code: 1, status: 'RUNNER_ERROR' };
}
const baseSha = process.env.V5_BASE_SHA ?? manifest.base_sha
  ?? execFileSync('git', ['merge-base', 'origin/main', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const testOnlySha = process.env.V5_TEST_ONLY_SHA ?? candidate.sha;
const testOnlyShaKind = process.env.V5_TEST_ONLY_SHA_KIND ?? candidate.kind;
const finalizer = await finalizeV5ExpectedRed({
  wpId,
  reportPath,
  baseSha,
  testOnlySha,
  testOnlyShaKind,
  manifestPath: suppliedManifestPath,
  reentryId: manifest.reentry_id,
  command: `node tools/ci/run_v5_expected_red.mjs ${wpId}${suppliedManifestPath ? ` --reentry-manifest ${suppliedManifestPath}` : ''}`,
  runnerError,
  root,
});
if (run.exit_code !== 0 && finalizer.accepted) {
  console.error('Expected-red evidence passed its declared signature despite the Cucumber runner exit code.');
}
process.exitCode = finalizer.exit_code;
