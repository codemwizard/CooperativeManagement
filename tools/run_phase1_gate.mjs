import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRequiredCommand } from './phase1-gate-runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PHASE1_GATE_COMMANDS = [
  'verify:phase0', 'verify:phase1:contracts', 'verify:phase1:predecessors', 'verify:wp1.7',
  'typecheck:v4', 'build:workspace', 'verify:arch', 'test:unit', 'test:db:migrations', 'test:db --workspace @symphony/db',
  'test:api', 'test:workspace', 'test:wp6.1', 'test:bdd:phase1', 'verify:wp1.6', 'verify:wp6.1',
  'test:wp5.5', 'verify:trace', 'test:a11y', 'test:login:api', 'verify:legacy-floor', 'test:e2e',
];

export async function runPhase1Gate({ candidateSha = process.env.PHASE1_CANDIDATE_SHA, run = runRequiredCommand } = {}) {
  assert.match(candidateSha ?? '', /^[0-9a-f]{40}$/i, 'Set PHASE1_CANDIDATE_SHA to the full clean candidate commit before running the Phase 1 gate.');
  for (const entry of PHASE1_GATE_COMMANDS) {
    const [script, ...fixedArgs] = entry.split(' ');
    const args = ['run', script];
    if (script === 'verify:wp1.7') args.push('--', candidateSha);
    else if (fixedArgs.length) args.push(...fixedArgs);
    console.log(`\n> npm ${args.join(' ')}`);
    await run('npm', args, { cwd: ROOT, env: process.env });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runPhase1Gate().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
