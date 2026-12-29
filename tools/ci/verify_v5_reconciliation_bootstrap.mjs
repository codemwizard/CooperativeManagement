import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const bootstrapRoot = 'docs/agent-bootstrap/v5-reconciliation';
const expected = new Map([
  [`${bootstrapRoot}/AGENT_DIRECTIVE_STAKEHOLDER_COMPETITOR_RECONCILIATION_v1.1.md`, 'e7906b9784535684ff1fcc2cd5a99ca5e33c2dc4d025a5fe33a2fa39b4f45d6d'],
  [`${bootstrapRoot}/Latest-Remediation-v1.1.txt`, 'd5634d20bdad5419afb4164ab75d11645066985a8c8223478fc40150567c5ebe'],
  [`${bootstrapRoot}/sources/Symphony_Stakeholder_Competitor_V5_Implementation_Reconciliation.md`, 'a33e63ad6807bda207e5b4fd27e238bd51cce3ec5c88463bb9a7e333c8813c8f'],
  [`${bootstrapRoot}/sources/Symphony_V5_Evidence_and_Requirement_Reconciliation_Review.md`, 'e756c0fb9c12a08bebd161a0edb0730dcfeddcd1f954baa961cda25206416054'],
]);

const failures = [];
for (const [relativePath, expectedHash] of expected) {
  try {
    const content = await readFile(resolve(repositoryRoot, relativePath));
    const actualHash = createHash('sha256').update(content).digest('hex');
    if (actualHash !== expectedHash) failures.push(`${relativePath}: SHA-256 ${actualHash} does not match recorded ${expectedHash}`);
  } catch (error) {
    failures.push(`${relativePath}: cannot read source (${error.message})`);
  }
}

for (const [relativePath, requiredText] of [
  ['AGENTS.md', 'verify:v5:reconciliation-bootstrap'],
  [`${bootstrapRoot}/README.md`, 'Stage 0 is read-only'],
  [`${bootstrapRoot}/README.md`, 'deliberately not included here'],
]) {
  try {
    const content = await readFile(resolve(repositoryRoot, relativePath), 'utf8');
    if (!content.includes(requiredText)) failures.push(`${relativePath}: required bootstrap instruction is missing: ${requiredText}`);
  } catch (error) {
    failures.push(`${relativePath}: cannot read instruction (${error.message})`);
  }
}

if (failures.length > 0) {
  console.error('FAIL V5 reconciliation bootstrap:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`PASS V5 reconciliation bootstrap: ${expected.size} source hashes and mandatory entry instructions verified.`);
}
