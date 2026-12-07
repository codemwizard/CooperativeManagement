import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRequiredCommand } from './phase1-gate-runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const candidate = args.find((arg) => /^[0-9a-f]{40}$/i.test(arg)) ?? process.env.PHASE1_CANDIDATE_SHA;
assert.match(candidate ?? '', /^[0-9a-f]{40}$/i,
  'Set PHASE1_CANDIDATE_SHA to the full clean candidate commit for exact WP1.7 verification.');
const modes = args.filter((arg) => ['--preflight', '--finalize'].includes(arg));
assert.ok(modes.length <= 1 && args.every((arg) => /^[0-9a-f]{40}$/i.test(arg) || ['--preflight', '--finalize'].includes(arg)),
  'WP1.7 accepts one candidate SHA and at most one verification mode.');
await runRequiredCommand(process.execPath, ['tools/verify_wp1_7_closure.mjs', candidate, ...modes], { cwd: ROOT });
