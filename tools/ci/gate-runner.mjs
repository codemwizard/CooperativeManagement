import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const REQUIRED_GATES = [
  'phase0-shared', 'phase1-regression', 'phase1-closure', 'phase2-process', 'phase2-post-merge', 'general-maintenance',
];
const REQUIRED_COMMAND_FIELDS = [
  'command', 'purpose', 'scope', 'expected_result', 'environment_loading', 'timeout_seconds',
  'raw_evidence', 'structured_evidence', 'retention_class',
];
const CLOSURE_ONLY = /(?:verify:wp1\.7|verify:wp1\.6|verify:wp6\.1|verify:wp5\.2|verify:wp5\.3|verify:phase1:predecessors)/;

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function validateGate(gate, expectedId) {
  assert.equal(gate.schema_version, 1, `${expectedId} schema_version must be 1.`);
  assert.match(gate.version ?? '', /^\d+\.\d+\.\d+$/, `${expectedId} version must be semantic.`);
  assert.equal(gate.gate_id, expectedId, `${expectedId} gate_id mismatch.`);
  for (const field of ['owner', 'approving_authority', 'scope']) assert.ok(gate[field], `${expectedId} requires ${field}.`);
  assert.ok(Array.isArray(gate.commands) && gate.commands.length > 0, `${expectedId} requires ordered commands.`);
  for (const [index, command] of gate.commands.entries()) {
    for (const field of REQUIRED_COMMAND_FIELDS) assert.ok(command[field] !== undefined && command[field] !== '', `${expectedId} command ${index + 1} requires ${field}.`);
    assert.match(command.command, /^npm run [a-zA-Z0-9:._-]+(?:\s+--workspace\s+@[a-zA-Z0-9/@._-]+)?$/, `${expectedId} command ${index + 1} must use the auditable npm run form.`);
    assert.ok(Number.isInteger(command.timeout_seconds) && command.timeout_seconds > 0, `${expectedId} command ${index + 1} timeout is invalid.`);
    for (const field of ['raw_evidence', 'structured_evidence']) {
      assert.ok(command[field].startsWith('artifacts/v5/'), `${expectedId} evidence path must be V5-specific.`);
      assert.ok(!command[field].split(/[\\/]/).includes('..'), `${expectedId} evidence path cannot traverse directories.`);
    }
  }
}

export function validateGateManifests(root = process.cwd()) {
  const directory = path.join(root, 'tools/ci/gate-manifests');
  const gates = Object.fromEntries(REQUIRED_GATES.map((id) => [id, readJson(path.join(directory, `${id}.json`))]));
  for (const id of REQUIRED_GATES) validateGate(gates[id], id);

  const regressionCommands = gates['phase1-regression'].commands.map((item) => item.command).join('\n');
  assert.doesNotMatch(regressionCommands, /verify:phase1(?:\s|$)/, 'Later-phase regression cannot invoke Phase 1 closure.');
  assert.doesNotMatch(regressionCommands, CLOSURE_ONLY, 'Later-phase regression cannot invoke a historical exact-candidate verifier.');
  const regressionOrder = gates['phase1-regression'].commands.map((item) => item.command);
  assert.ok(regressionOrder.indexOf('npm run test:db:migrations') < regressionOrder.indexOf('npm run db:migrate:test'), 'Migration behavior tests must precede installation of the isolated regression schema.');
  assert.ok(regressionOrder.indexOf('npm run db:migrate:test') < regressionOrder.indexOf('npm run test:db --workspace @symphony/db'), 'The isolated regression schema must be migrated before PostgreSQL integration tests.');
  assert.ok(gates['phase1-closure'].commands.some((item) => item.command === 'npm run verify:phase1'), 'Phase 1 closure must include its exact candidate gate.');
  const processCommands = gates['phase2-process'].commands.map((item) => item.command);
  assert.deepEqual(processCommands, [
    'npm run verify:phase0', 'npm run verify:phase1:regression', 'npm run test:phase-routing',
    'npm run verify:ci-manifests', 'npm run verify:workflow-routing', 'npm run verify:process-docs',
    'npm run verify:v5:inventory', 'npm run verify:v5:evidence', 'npm run verify:v5:runner-wiring', 'npm run verify:v5:decisions',
  ], 'Phase 2 process gate order must match its approved sequence.');
  const active = readJson(path.join(root, 'tools/ci/active-phase.json'));
  assert.equal(active.schema_version, 1, 'Active-phase schema_version must be 1.');
  assert.equal(active.gate_manifest, 'gate-manifests/phase2-post-merge.json', 'Active phase must reference the aggregate Phase 2 post-merge gate.');
  assert.equal(active.post_merge_gate, gates['phase2-post-merge'].gate_id, 'Active phase and post-merge gate disagree.');
  assert.doesNotMatch(active.post_merge_gate, /closure|wp1\.7|predecessor/i, 'Active phase cannot select historical closure verifiers.');
  return gates;
}

function execute(command, cwd, timeout, env) {
  const [, , script, ...extra] = command.match(/^(npm run) ([a-zA-Z0-9:._-]+)(.*)$/) ?? [];
  assert.ok(script, `Unsupported manifest command: ${command}`);
  const trailing = extra.join('').trim();
  const args = ['run', script];
  if (trailing) args.push(...trailing.split(/\s+/));
  if (env.npm_execpath) {
    return spawnSync(process.execPath, [env.npm_execpath, ...args], { cwd, encoding: 'utf8', timeout, env });
  }
  if (process.platform === 'win32') {
    return { status: 1, stdout: '', stderr: 'The gate runner must be started by the pinned npm CLI on Windows (npm_execpath is missing).' };
  }
  return spawnSync('npm', args, { cwd, encoding: 'utf8', timeout, env });
}

function sanitizeOutput(value, env) {
  let output = String(value ?? '');
  for (const [key, secret] of Object.entries(env)) {
    if (!/(?:SECRET|TOKEN|PASSWORD|CREDENTIAL|DATABASE_URL|API_KEY)/i.test(key) || typeof secret !== 'string' || secret.length < 4) continue;
    output = output.split(secret).join('[REDACTED]');
  }
  return output.replace(/(postgres(?:ql)?:\/\/)[^\s/@:]+:[^\s/@]+@/gi, '$1[REDACTED]@');
}

export async function runGateManifest(manifest, { cwd = process.cwd(), run = (command, { entry, env: childEnv }) => execute(command, cwd, entry.timeout_seconds * 1000, childEnv), env = process.env } = {}) {
  assert.ok(manifest && Array.isArray(manifest.commands) && manifest.commands.length > 0, 'Gate manifest has no commands.');
  for (const entry of manifest.commands) {
    console.log(`\n> ${entry.command}`);
    let result;
    try {
      result = await run(entry.command, { entry, env, cwd });
    } catch (error) {
      result = { status: 1, stdout: '', stderr: error?.message ?? String(error) };
    }
    const status = Number.isInteger(result?.status) ? result.status : 1;
    const rawPath = path.join(cwd, entry.raw_evidence);
    const structuredPath = path.join(cwd, entry.structured_evidence);
    mkdirSync(path.dirname(rawPath), { recursive: true });
    mkdirSync(path.dirname(structuredPath), { recursive: true });
    const output = sanitizeOutput(`${result?.stdout ?? ''}${result?.stderr ? `${result.stdout ? '\n' : ''}${result.stderr}` : result?.error ? `\n${result.error.message}` : ''}`, env);
    writeFileSync(rawPath, output, 'utf8');
    writeFileSync(structuredPath, `${JSON.stringify({
      schema_version: 1,
      gate_id: manifest.gate_id,
      command: entry.command,
      exit_code: status,
      completed_at: new Date().toISOString(),
      runtime: { node: process.version, platform: process.platform },
      environment_keys: Object.keys(env).filter((key) => /^(CI|DATA_MODE|NODE_ENV|SYNTHETIC_ONLY|.*DATABASE_URL|.*_ADDR)$/.test(key)).sort(),
      raw_evidence: entry.raw_evidence,
      retention_class: entry.retention_class,
    }, null, 2)}\n`, 'utf8');
    if (result?.stdout) process.stdout.write(sanitizeOutput(result.stdout, env));
    if (result?.stderr) process.stderr.write(sanitizeOutput(result.stderr, env));
    if (status !== 0) throw new Error(`Required command exited with status ${status}: ${entry.command}`);
  }
}
