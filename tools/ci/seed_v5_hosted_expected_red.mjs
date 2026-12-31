import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { uploadAndVerifyEvidence } from './v5-s3-evidence-store.mjs';
import { verifyV5HostedExpectedRedSnapshot } from './v5-wp-start-gate.mjs';

export function buildV5HostedExpectedRedSeedPlan(manifest, { root = process.cwd() } = {}) {
  const snapshot = manifest.durable_evidence?.hosted_ci_snapshot;
  if (!snapshot) return [];

  verifyV5HostedExpectedRedSnapshot(manifest, { root });
  const snapshotRoot = path.join(root, snapshot);
  const pointerPath = path.join(snapshotRoot, 'evidence-pointer.json');
  const pointerBytes = readFileSync(pointerPath);
  const pointer = JSON.parse(pointerBytes.toString('utf8'));
  const plan = pointer.objects.map((object) => {
    assert.match(object.object_key, /^evidence\/v5\/wp-v5-0[0-8]\/expected-red\/[a-z0-9._-]+$/i, 'Hosted expected-red object key is outside the accepted evidence namespace.');
    const filename = path.posix.basename(object.object_key);
    const sourcePath = path.join(snapshotRoot, filename);
    assert.ok(existsSync(sourcePath), `Hosted expected-red snapshot is missing ${filename}.`);
    return { sourcePath, objectKey: object.object_key, bucket: object.bucket, bytes: object.bytes, sha256: object.sha256 };
  });
  const pointerObjectKey = manifest.expected_red?.accepted_evidence?.pointer_object_key;
  assert.match(pointerObjectKey ?? '', /^evidence\/v5\/wp-v5-0[0-8]\/expected-red\/evidence-pointer\.json$/i, 'Accepted expected-red pointer key is missing or outside its WP namespace.');
  assert.ok(pointer.objects.length > 0, 'Hosted expected-red pointer contains no accepted evidence objects.');
  plan.push({
    sourcePath: pointerPath,
    objectKey: pointerObjectKey,
    bucket: pointer.objects[0].bucket,
    bytes: pointerBytes.length,
    sha256: manifest.expected_red.accepted_evidence.pointer_sha256,
  });
  return plan;
}

export async function seedV5HostedExpectedRed({ wpId, root = process.cwd(), env = process.env } = {}) {
  assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A valid V5 work-package ID is required.');
  const manifestPath = path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.work_package, wpId, 'Expected-red manifest names a different work package.');
  const plan = buildV5HostedExpectedRedSeedPlan(manifest, { root });
  if (plan.length === 0) return { skipped: true, work_package: wpId, reason: 'manifest has no hosted expected-red snapshot' };

  const bucket = env.V5_EVIDENCE_S3_BUCKET;
  assert.ok(bucket, 'V5_EVIDENCE_S3_BUCKET must be configured before seeding the accepted expected-red snapshot.');
  for (const item of plan) {
    assert.equal(item.bucket, bucket, `Hosted expected-red evidence bucket disagrees for ${item.objectKey}.`);
    const uploaded = await uploadAndVerifyEvidence({ filePath: item.sourcePath, objectKey: item.objectKey, root, env });
    assert.equal(uploaded.bytes, item.bytes, `Seeded expected-red size disagrees for ${item.objectKey}.`);
    assert.equal(uploaded.sha256, item.sha256, `Seeded expected-red digest disagrees for ${item.objectKey}.`);
  }
  return { skipped: false, work_package: wpId, bucket, object_count: plan.length, pointer_sha256: plan.at(-1).sha256, retrieved_and_verified: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedV5HostedExpectedRed({ wpId: process.argv[2] ?? process.env.V5_WP_ID })
    .then((result) => console.log(JSON.stringify(result)))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
