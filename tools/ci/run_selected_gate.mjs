import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGateManifest, validateGateManifests } from './gate-runner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const gateId = process.argv[2];
assert.match(gateId ?? '', /^[a-z0-9-]+$/, 'Selected gate id is missing or malformed.');
const gatePath = path.join(root, 'tools/ci/gate-manifests', `${gateId}.json`);
if (!existsSync(gatePath)) throw new Error(`No executable manifest exists for selected gate ${gateId}; CI will not fall back to another phase or claim acceptance.`);
const gates = validateGateManifests(root);
assert.ok(gates[gateId], `Selected gate ${gateId} is not registered in the gate contract.`);
const manifest = JSON.parse(readFileSync(gatePath, 'utf8'));
await runGateManifest(manifest, { cwd: root });
console.log(`PASS selected gate ${gateId}; this does not accept any other phase or WP.`);
