import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { resolveV5ReentryManifestPath, validateV5ReentryManifest } from './v5-controlled-reentry.mjs';

const root = process.cwd();
const manifestPath = process.argv[2];
assert.ok(manifestPath, 'Usage: node tools/ci/verify_v5_reentry_manifest.mjs <re-entry-manifest.json>');
const absolute = resolveV5ReentryManifestPath(root, manifestPath);
const manifest = JSON.parse(readFileSync(absolute, 'utf8'));
const result = validateV5ReentryManifest(manifest, { root });
console.log(`PASS ${result.work_package} ${result.reentry_id}: ${result.status}; ${result.scenario_ids.length} scoped scenario(s); prior exit ${result.prior_exit_sha} preserved.`);
