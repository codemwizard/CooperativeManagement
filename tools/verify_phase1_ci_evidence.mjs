import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateEvidence } from './phase1-contracts.js';
import { PHASE1_GATE_COMMANDS } from './run_phase1_gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactDirectory = path.resolve(root, process.env.PHASE1_CI_ARTIFACT_DIR ?? 'artifacts');
const artifactRelativeDirectory = path.relative(root, artifactDirectory);
assert.ok(artifactRelativeDirectory !== '..' && !artifactRelativeDirectory.startsWith(`..${path.sep}`)
  && !path.isAbsolute(artifactRelativeDirectory), 'PHASE1_CI_ARTIFACT_DIR must remain inside the repository.');
const evidencePath = path.join(artifactDirectory, 'phase1-ci-evidence.json');
const record = JSON.parse(await readFile(evidencePath, 'utf8'));
const schema = JSON.parse(await readFile(path.join(root, 'evidence/phase1/task-evidence.schema.json'), 'utf8'));
const errors = validateEvidence(record, schema);
assert.deepEqual(errors, [], `REM-WP7.2 evidence must validate against REM-WP0.12: ${errors.join('; ')}`);
assert.equal(record.task_id, 'REM-WP7.2');
assert.equal(record.commit, process.env.GITHUB_SHA, 'evidence must be bound to the workflow candidate SHA');
assert.equal(record.commands.length, 2);
const migration = record.commands.find((command) => command.command === 'npm run db:migrate:test');
assert.ok(migration, 'candidate migrations must run before the integrated gate');
const gate = record.commands.find((command) => command.command === 'npm run verify:phase1');
assert.ok(gate, 'the complete Phase 1 aggregate command must be retained');
const migrationArtifactPath = path.join(root, migration.artifact);
await access(migrationArtifactPath);
const migrationRaw = await readFile(migrationArtifactPath, 'utf8');
const expectedMigrationResult = process.env.PHASE1_MIGRATION_OUTCOME === 'success' ? 'passed'
  : process.env.PHASE1_MIGRATION_OUTCOME === 'failure' ? 'failed' : 'blocked';
assert.equal(migration.result, expectedMigrationResult, 'migration evidence must match its workflow step outcome');
if (process.env.PHASE1_MIGRATION_OUTCOME === 'success') {
  assert.match(migrationRaw, /Schema: symphony/);
  assert.match(migrationRaw, /No new migrations to apply|migration\(s\) applied successfully/);
}
const artifactPath = path.join(root, gate.artifact);
await access(artifactPath);
const raw = await readFile(artifactPath, 'utf8');
if (process.env.PHASE1_GATE_OUTCOME === 'success') {
  assert.equal(gate.result, 'passed');
  let previous = -1;
  for (const required of PHASE1_GATE_COMMANDS) {
    const position = raw.indexOf(`> npm run ${required}`);
    assert.ok(position > previous, `integrated-gate log omits or reorders required check ${required}`);
    previous = position;
  }
  assert.match(raw, /All \d+ mandatory Phase 1 BDD scenarios were executed and passed; \d+ approved later-phase scenarios remain in the global inventory\./);
  const ancillaryAcceptancePassed = migration.result === 'passed'
    && process.env.PHASE1_SERVICE_HEALTH === 'healthy'
    && process.env.PHASE1_ROLE_FINALIZER_OUTCOME === 'success';
  assert.equal(record.status.gate_verified === 'passed', ancillaryAcceptancePassed,
    'overall gate status must also reflect service health and test-role finalization');
} else {
  assert.ok(['failed', 'blocked'].includes(gate.result), 'a non-successful gate must not be reported as passed');
  assert.notEqual(record.status.gate_verified, 'passed');
}
console.log(`PASS REM-WP7.2 evidence schema, candidate binding, retained log and gate outcome (${gate.result}; service health ${record.claims.configuration_proved}).`);
