import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseDocument } from 'yaml';

const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
const parsed = parseDocument(workflow, { uniqueKeys: true });
assert.equal(parsed.errors.length, 0, `CI workflow YAML is invalid: ${parsed.errors.map((error) => error.message).join('; ')}`);
assert.match(workflow, /^  phase-routing:\r?$/m, 'CI must classify the source branch before phase-specific jobs.');
assert.match(workflow, /'feature\/\*\*'/, 'Feature branches must start CI.');
assert.match(workflow, /'phase\*\/\*\*'/, 'Numbered phase branches must start CI.');
assert.match(workflow, /ROUTE_HEAD_REF:\s*\$\{\{\s*github\.head_ref\s*\}\}/, 'PR routing must receive github.head_ref.');
assert.match(workflow, /ROUTE_REF_NAME:\s*\$\{\{\s*github\.ref_name\s*\}\}/, 'Push routing must receive github.ref_name.');
assert.match(workflow, /phase1-integrated:[\s\S]*?needs:\s*phase-routing[\s\S]*?if:\s*needs\.phase-routing\.outputs\.phase_gate\s*==\s*'phase1-closure'/, 'Phase 1 closure must be conditional on the classifier.');
assert.match(workflow, /phase2-process:[\s\S]*?needs:\s*phase-routing[\s\S]*?if:\s*needs\.phase-routing\.outputs\.phase_gate\s*==\s*'phase2-process'/, 'Phase 2 process work must have its own conditional gate.');
assert.match(workflow, /selected-phase-gate:[\s\S]*?verify:selected-phase-gate/, 'Other selected phase gates must execute only their own manifests.');
assert.match(workflow, /phase0-gate:/, 'Shared Phase 0 regression must remain available.');
assert.match(workflow, /legacy-e2e:/, 'Legacy full regression must remain available.');
console.log('PASS source branch classifier inputs and phase-specific workflow conditions.');
