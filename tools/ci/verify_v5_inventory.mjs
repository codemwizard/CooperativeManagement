import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const file = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json';
const inventory = JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const result = validateV5AcceptanceInventory(inventory, root);
console.log(`PASS V5 inventory v${inventory.version}: ${result.scenario_count} scenarios trace to one card/WP and source requirement; none is represented as executed acceptance.`);
