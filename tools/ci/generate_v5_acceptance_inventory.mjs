import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const inventory = buildV5AcceptanceInventory(root);
const output = path.join(root, 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json');
writeFileSync(output, `${JSON.stringify(inventory, null, 2)}\n`, 'utf8');
const implemented = inventory.scenarios.filter((scenario) => scenario.implementation_state === 'IMPLEMENTED').length;
console.log(`Wrote ${inventory.scenarios.length} scenarios from canonical traceability and the step map (${implemented} executable); this is not execution evidence.`);
