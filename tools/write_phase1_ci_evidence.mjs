import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import Ajv2020 from 'ajv/dist/2020.js';
import pg from 'pg';
import { validateEvidence } from './phase1-contracts.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configuredArtifactDirectory = process.env.PHASE1_CI_ARTIFACT_DIR ?? 'artifacts';
const artifactDirectory = path.resolve(root, configuredArtifactDirectory);
const artifactRelativeDirectory = path.relative(root, artifactDirectory);
if (artifactRelativeDirectory === '..' || artifactRelativeDirectory.startsWith(`..${path.sep}`) || path.isAbsolute(artifactRelativeDirectory)) {
  throw new Error('PHASE1_CI_ARTIFACT_DIR must remain inside the repository.');
}
const output = path.join(artifactDirectory, 'phase1-ci-evidence.json');
const logPath = path.join(artifactDirectory, 'phase1-gate.raw.log');
const migrationLogPath = path.join(artifactDirectory, 'phase1-db-migrate.raw.log');
await mkdir(artifactDirectory, { recursive: true });
let rawLog = '';
try { rawLog = await readFile(logPath, 'utf8'); } catch { /* setup can fail before the gate creates a log */ }
await writeFile(logPath, rawLog, 'utf8');
let migrationLog = '';
try { migrationLog = await readFile(migrationLogPath, 'utf8'); } catch { /* role/service setup can fail before migrations run */ }
await writeFile(migrationLogPath, migrationLog, 'utf8');

const outcome = process.env.PHASE1_GATE_OUTCOME;
const migrationOutcome = process.env.PHASE1_MIGRATION_OUTCOME ?? 'not_started';
const serviceHealth = process.env.PHASE1_SERVICE_HEALTH ?? 'not_started';
const serviceStepOutcome = process.env.PHASE1_SERVICE_STEP_OUTCOME ?? 'not_started';
const roleFinalizerOutcome = process.env.PHASE1_ROLE_FINALIZER_OUTCOME ?? 'not_started';
const gatePassed = outcome === 'success';
const migrationsPassed = migrationOutcome === 'success';
const passed = gatePassed && migrationsPassed && serviceHealth === 'healthy' && roleFinalizerOutcome === 'success';
const result = gatePassed ? 'passed' : outcome === 'failure' ? 'failed' : 'blocked';
const gateVerification = passed ? 'passed'
  : outcome === 'failure' || migrationOutcome === 'failure' || (gatePassed && roleFinalizerOutcome === 'failure') ? 'failed'
    : 'blocked';
const migrationResult = migrationsPassed ? 'passed' : migrationOutcome === 'failure' ? 'failed' : 'blocked';
const commit = process.env.GITHUB_SHA ?? '';
if (!/^[0-9a-f]{40}$/i.test(commit)) throw new Error('GITHUB_SHA must identify the full integrated-gate candidate commit.');

let postgres = 'unavailable';
let databaseRole = 'not available';
if (process.env.PHASE1_TEST_ADMIN_DATABASE_URL) {
  const pool = new pg.Pool({ connectionString: process.env.PHASE1_TEST_ADMIN_DATABASE_URL, connectionTimeoutMillis: 3000 });
  try {
    const { rows } = await pool.query("SELECT current_setting('server_version') AS version, current_user AS role");
    postgres = rows[0]?.version ?? postgres;
    databaseRole = `${rows[0]?.role ?? 'unknown'} (isolated test database owner)`;
  } catch {
    // Preserve evidence that service setup failed without exposing connection details.
  } finally {
    await pool.end();
  }
}
const npm = execFileSync(
  process.platform === 'win32' ? 'npm.cmd' : 'npm',
  ['--version'],
  { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' },
).trim();
const record = {
  schema_version: 1,
  task_id: 'REM-WP7.2',
  status: {
    implementation: 'complete',
    unit_test: passed ? 'passed' : 'pending',
    integration_test: passed ? 'passed' : 'pending',
    bdd_ui_test: passed ? 'passed' : 'pending',
    gate_verified: gateVerification,
  },
  commit,
  environment: {
    node: process.versions.node,
    npm,
    postgres,
    database_role: databaseRole,
    data_mode: process.env.DATA_MODE === 'test' ? 'test' : 'unknown',
    key_provider: 'local-test',
  },
  commands: [
    {
      command: 'npm run db:migrate:test',
      result: migrationResult,
      artifact: path.relative(root, migrationLogPath).split(path.sep).join('/'),
    },
    {
      command: 'npm run verify:phase1',
      result,
      artifact: path.relative(root, logPath).split(path.sep).join('/'),
    },
  ],
  claims: {
    behavior_proved: passed
      ? 'The integrated CI candidate completed every required Phase 1 gate command in declared order, including the frozen BDD manifest and exact WP1.7 evidence verification.'
      : `The integrated CI job retained its result without claiming acceptance; migrations=${migrationOutcome}, gate=${outcome ?? 'not_started'}, service health=${serviceHealth}, test-role finalizer=${roleFinalizerOutcome}.`,
    path_proved: 'Clean GitHub Actions checkout, pinned Node/npm, isolated PostgreSQL and OpenBao services, aggregate gate runner, raw command log, and REM-WP0.12 task evidence schema.',
    configuration_proved: `DATA_MODE=test; migration setup=${migrationOutcome}; service health=${serviceHealth}; service setup step=${serviceStepOutcome}; role finalizer=${roleFinalizerOutcome}; no production database or key provider was used.`,
    coverage_limitations: passed ? [] : ['The full integrated Phase 1 gate did not pass on this candidate.'],
  },
  limitations: passed ? [] : [`Integrated gate outcome=${outcome ?? 'not_started'}; migration setup=${migrationOutcome}; service health=${serviceHealth}; test-role finalizer=${roleFinalizerOutcome}.`],
  unresolved_decisions: [],
  reviewer: 'GitHub Actions integrated Phase 1 CI evidence writer; independent WP8 review remains separate.',
};
const schema = JSON.parse(await readFile(path.join(root, 'evidence/phase1/task-evidence.schema.json'), 'utf8'));
const errors = validateEvidence(record, schema);
if (errors.length) throw new Error(`REM-WP7.2 evidence schema validation failed: ${errors.join('; ')}`);
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
if (!validate(record)) throw new Error(`REM-WP7.2 evidence schema validation failed: ${JSON.stringify(validate.errors)}`);
await writeFile(output, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
console.log(`Wrote schema-valid REM-WP7.2 evidence for ${commit}: ${passed ? 'PASS' : result.toUpperCase()}; service health ${serviceHealth}.`);
