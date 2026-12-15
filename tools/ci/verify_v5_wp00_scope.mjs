import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateV5WpStartManifest } from './v5-wp-start-gate.mjs';

const root = process.cwd();
const manifestPath = path.join(root, 'tools/ci/gate-manifests/v5-wp-00.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const { selected } = validateV5WpStartManifest(manifest, { root });
console.log(`PASS WP-V5-00 shared foundation: ${selected.map((scenario) => scenario.scenario_id).join(', ')} on ${manifest.test_boundary.path}#${manifest.test_boundary.export}; all ten DOM handoffs are reconciled; product acceptance and independent review remain open; Activity API implementation remains assigned to WP-V5-03.`);
