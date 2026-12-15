import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGateManifest, validateGateManifests } from './gate-runner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const gateId = process.argv[2];
assert.ok(gateId, 'Provide a gate id.');
const gates = validateGateManifests(root);
assert.ok(gates[gateId], `No reviewed gate manifest exists for ${gateId}.`);
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/gate-manifests', `${gateId}.json`), 'utf8'));
const executeGate = (env) => runGateManifest(manifest, { cwd: root, env });
if (gateId === 'phase1-regression' && process.env.GITHUB_ACTIONS !== 'true') {
  const { withLocalPhase1GateEnvironment } = await import('../run_phase1_gate.mjs');
  await withLocalPhase1GateEnvironment(executeGate);
} else {
  await executeGate(process.env);
}
console.log(`${gateId === 'phase2-process' ? 'ROUTING_READY' : gateId.toUpperCase() + '_PASSED'}: ${gateId}; this result does not accept a V5 product WP.`);
