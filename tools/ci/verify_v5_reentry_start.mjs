import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { retrieveAndVerifyEvidence, verifyDevelopmentEvidenceStore } from './v5-s3-evidence-store.mjs';
import { resolveV5ReentryManifestPath, validateV5ReentryManifest, v5ReentryEvidencePaths } from './v5-controlled-reentry.mjs';

const root = process.cwd();
const manifestPath = process.argv[2];
assert.ok(manifestPath, 'Usage: node tools/ci/verify_v5_reentry_start.mjs <re-entry-manifest.json>');
const manifest = JSON.parse(readFileSync(resolveV5ReentryManifestPath(root, manifestPath), 'utf8'));
validateV5ReentryManifest(manifest, { root });
assert.equal(manifest.status, 'EXPECTED_RED_ACCEPTED', 'Controlled re-entry start gate requires accepted test-only expected-red evidence.');
const branch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME
  || (await import('node:child_process')).execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).trim();
assert.match(branch, new RegExp(manifest.branch_pattern), `Source branch ${branch} does not select ${manifest.work_package} re-entry.`);
await verifyDevelopmentEvidenceStore();

const paths = v5ReentryEvidencePaths(manifest);
const accepted = manifest.expected_red.accepted_evidence;
const pointerPath = `${manifest.artifact_namespace}/expected-red/evidence-pointer.remote.json`;
const pointer = await retrieveAndVerifyEvidence({ objectKey: accepted.pointer_object_key, outputPath: pointerPath, root });
assert.equal(pointer.sha256, accepted.pointer_sha256, 'Controlled re-entry evidence pointer digest does not match its manifest.');
const pointerRecord = JSON.parse(readFileSync(path.join(root, pointerPath), 'utf8'));
assert.equal(pointerRecord.status, 'EXPECTED_RED', 'Controlled re-entry pointer status is not EXPECTED_RED.');
assert.equal(pointerRecord.work_package, manifest.work_package, 'Controlled re-entry pointer names another WP.');
assert.equal(pointerRecord.reentry_id, manifest.reentry_id, 'Controlled re-entry pointer names another remediation cycle.');
assert.equal(pointerRecord.base_sha, accepted.base_sha, 'Controlled re-entry pointer has a different base SHA.');
assert.equal(pointerRecord.test_only_sha, accepted.test_only_sha, 'Controlled re-entry pointer has a different test-only SHA.');
assert.ok(pointerRecord.objects.some((object) => object.object_key === paths.evidenceReport && object.sha256 === accepted.report_sha256), 'Controlled re-entry pointer does not contain the exact expected-red report.');
const reportPath = `${manifest.artifact_namespace}/expected-red/cucumber-report.remote.json`;
const report = await retrieveAndVerifyEvidence({ objectKey: paths.evidenceReport, outputPath: reportPath, root });
assert.equal(report.sha256, accepted.report_sha256, 'Controlled re-entry Cucumber report digest does not match its manifest.');
for (const command of manifest.regression_commands) {
  const match = /^npm run ([a-zA-Z0-9:_-]+)$/.exec(command);
  assert.ok(match, `Unsupported controlled re-entry regression command: ${command}`);
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, 'run', match[1]], { cwd: root, env: process.env, stdio: 'inherit' })
    : spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', match[1]], { cwd: root, env: process.env, stdio: 'inherit', shell: process.platform === 'win32' });
  assert.equal(result.status, 0, `Controlled re-entry regression command failed: ${command}`);
}
console.log(`${manifest.work_package} ${manifest.reentry_id} start gate passed; prior closeout remains unchanged and implementation may begin inside the declared scope.`);
