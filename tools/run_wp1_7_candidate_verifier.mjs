import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRequiredCommand } from './phase1-gate-runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidate = process.argv.slice(2).find((arg) => /^[0-9a-f]{40}$/i.test(arg)) ?? process.env.PHASE1_CANDIDATE_SHA;
assert.match(candidate ?? '', /^[0-9a-f]{40}$/i,
  'Set PHASE1_CANDIDATE_SHA to the full clean candidate commit for exact WP1.7 verification.');
await runRequiredCommand(process.execPath, ['tools/verify_wp1_7_closure.mjs', candidate], { cwd: ROOT });
