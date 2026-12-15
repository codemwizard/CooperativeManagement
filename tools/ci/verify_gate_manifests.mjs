import { validateGateManifests } from './gate-runner.mjs';

const gates = validateGateManifests();
for (const [id, gate] of Object.entries(gates)) console.log(`PASS ${id} v${gate.version}: ${gate.commands.length} ordered command(s)`);
console.log('PASS later-phase manifests exclude historical Phase 1 exact-candidate closure commands.');
