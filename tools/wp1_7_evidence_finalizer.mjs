import assert from 'node:assert/strict';

/**
 * Build the evidence update for a final WP1.7 verifier run.
 *
 * The caller must run the complete exact-candidate validation first and pass
 * verificationPassed=true only after all checks succeed. This function is pure:
 * it never mutates the pending record, allowing the caller to persist the proof
 * and then the finalized record only after validation has completed.
 */
export function finalizeWp17Evidence({ record, candidate, evidenceHead, finalArtifact, verificationPassed }) {
  assert.equal(verificationPassed, true, 'cannot finalize WP1.7 evidence before validation passes');
  assert.equal(record.task_id, 'REM-WP1.7');
  assert.equal(record.commit, candidate, 'WP1.7 finalization candidate must match the evidence record');
  assert.equal(record.status?.gate_verified, 'pending', 'WP1.7 finalization requires a pending gate record');
  assert.equal(record.status?.implementation, 'complete', 'WP1.7 implementation is incomplete');
  for (const key of ['unit_test', 'integration_test', 'bdd_ui_test']) {
    assert.equal(record.status?.[key], 'passed', `WP1.7 ${key} status is not passing`);
  }

  const preflightCommand = record.commands?.find((entry) =>
    entry.command?.includes(candidate) && entry.command?.includes('--preflight'));
  assert.ok(preflightCommand?.result === 'passed' && preflightCommand.artifact,
    'WP1.7 finalization requires a passing exact-candidate preflight artifact');
  assert.ok(finalArtifact && !record.commands.some((entry) => entry.artifact === finalArtifact),
    'WP1.7 final proof artifact must be new and explicitly named');

  const finalized = structuredClone(record);
  finalized.status.gate_verified = 'passed';
  finalized.limitations = (finalized.limitations ?? []).filter((item) =>
    !item.startsWith('WP1.7 exact-candidate verification is pending;'));
  finalized.reviewer = 'WP1.7 exact-candidate final verifier passed locally for the recorded implementation candidate; hosted WP7.2 integration and WP8 independent review remain outstanding.';
  finalized.commands.push({
    result: 'passed',
    command: `npm run verify:wp1.7 -- ${candidate} --finalize`,
    artifact: finalArtifact,
  });

  const proof = [
    `PASS REM-WP1.7 exact candidate ${candidate}; evidence HEAD ${evidenceHead}.`,
    'PASS mapped BDD-AUD-004 real API/PostgreSQL path, five profile results, source ancestry and approved red-run deviation record.',
    'PASS final evidence record marked gate_verified=passed after all exact-candidate checks.',
    '',
  ].join('\n');
  return { record: finalized, proof };
}
