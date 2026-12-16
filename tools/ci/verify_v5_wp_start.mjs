import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { assessV5WpStartReadiness, validateV5WpStartManifest, verifyV5HostedExpectedRedSnapshot, v5WpPostGateMode } from './v5-wp-start-gate.mjs';
import { retrieveAndVerifyEvidence, verifyDevelopmentEvidenceStore } from './v5-s3-evidence-store.mjs';

const root = process.cwd();
const wpId = process.argv[2] ?? process.env.V5_WP_ID;
assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A single valid WP-V5-00 through WP-V5-08 selection is required.');
const manifestPath = path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
if (!existsSync(manifestPath)) throw new Error(`No V5 start-gate manifest exists for ${wpId}; CI will fail closed.`);
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
validateV5WpStartManifest(manifest, { root });
const readiness = assessV5WpStartReadiness(manifest, { root });
const sourceBranch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME
  || spawnSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).stdout.trim();
if (!new RegExp(manifest.branch_pattern).test(sourceBranch)) {
  readiness.blockers.push(`source branch ${sourceBranch || '(unknown)'} does not select ${wpId} under the manifest branch pattern`);
  readiness.ready = false;
}
for (const command of manifest.non_bdd_checks) {
  const match = /^npm run ([a-zA-Z0-9:_-]+)$/.exec(command);
  if (!match) {
    readiness.blockers.push(`unsupported required non-BDD check command: ${command}`);
    readiness.ready = false;
    continue;
  }
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, 'run', match[1]], { cwd: root, env: { ...process.env, V5_WP_ID: wpId }, stdio: 'inherit' })
    : spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', match[1]], { cwd: root, env: { ...process.env, V5_WP_ID: wpId }, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) {
    readiness.blockers.push(`required non-BDD check failed: ${command} (exit ${result.status ?? result.error?.message ?? 'unknown'})`);
    readiness.ready = false;
  }
}
if (manifest.durable_evidence?.provider_status === 'DEVELOPMENT_LOCAL'
    && process.env.V5_EVIDENCE_S3_ACCESS_KEY_ID
    && process.env.V5_EVIDENCE_S3_SECRET_ACCESS_KEY) {
  try {
    const store = await verifyDevelopmentEvidenceStore();
    console.log(`Development evidence store reachable: ${store.provider} ${store.bucket} at ${store.endpoint}.`);
  } catch (error) {
    readiness.blockers.push(`development SeaweedFS store is not reachable with the loaded credentials: ${error.message}`);
    readiness.ready = false;
  }
}
let mode = 'expected-red';
if (manifest.status === 'EXPECTED_RED_ACCEPTED' && readiness.ready) {
  try {
    if (process.env.GITHUB_ACTIONS === 'true'
        && (!process.env.V5_EVIDENCE_S3_ACCESS_KEY_ID || !process.env.V5_EVIDENCE_S3_SECRET_ACCESS_KEY)
        && manifest.durable_evidence?.hosted_ci_snapshot) {
      const snapshot = verifyV5HostedExpectedRedSnapshot(manifest, { root });
      mode = v5WpPostGateMode(manifest);
      console.log(`Verified commit-pinned hosted expected-red snapshot: ${manifest.durable_evidence.hosted_ci_snapshot} (${snapshot.pointer_sha256}).`);
    } else {
      const pointerPath = `artifacts/v5/${wpId.toLowerCase()}/expected-red/evidence-pointer.remote.json`;
      const retrieved = await retrieveAndVerifyEvidence({ objectKey: manifest.expected_red.accepted_evidence.pointer_object_key, outputPath: pointerPath, root });
      const pointer = JSON.parse(readFileSync(path.join(root, pointerPath), 'utf8'));
      if (retrieved.sha256 !== manifest.expected_red.accepted_evidence.pointer_sha256
          || pointer.status !== 'EXPECTED_RED'
          || pointer.base_sha !== manifest.expected_red.accepted_evidence.base_sha
          || pointer.test_only_sha !== manifest.expected_red.accepted_evidence.test_only_sha
          || !pointer.objects.some((object) => object.object_key === `evidence/v5/${wpId.toLowerCase()}/expected-red/cucumber-report.json` && object.sha256 === manifest.expected_red.accepted_evidence.report_sha256)) {
        throw new Error('retrieved pointer does not match the manifest expected-red evidence reference');
      }
      mode = v5WpPostGateMode(manifest);
      console.log(`Verified accepted test-only evidence pointer: ${retrieved.object_key} (${retrieved.sha256}).`);
    }
  } catch (error) {
    readiness.blockers.push(`accepted test-only evidence could not be retrieved and verified: ${error.message}`);
    readiness.ready = false;
  }
}
if (!readiness.ready) {
  console.error(`${wpId} V5-WP-START is NOT READY.`);
  for (const blocker of readiness.blockers) console.error(`BLOCKED: ${blocker}`);
  process.exitCode = 1;
} else {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `mode=${mode}\n`);
  console.log(mode === 'preflight'
    ? `${wpId} start gate passed; implementation is not started, so only the verified preflight path runs.`
    : `${wpId} preflight is ready for the implementation path.`);
}
