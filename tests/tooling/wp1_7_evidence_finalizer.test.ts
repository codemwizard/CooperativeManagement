import { describe, expect, it } from 'vitest';
import { finalizeWp17Evidence } from '../../tools/wp1_7_evidence_finalizer.mjs';

const candidate = 'c7af733657b64ddd0aaa6f846bf3b39f87bf0d18';
const evidenceHead = '989926eae440b4c6945840bfe7043da20836832e';
const preflightArtifact = `evidence/phase1/wp1.7/local/2026-12-07/candidate-${candidate}/preflight-verifier.log`;
const finalArtifact = `evidence/phase1/wp1.7/local/2026-12-07/candidate-${candidate}/final-verifier.log`;

function pendingRecord() {
  return {
    task_id: 'REM-WP1.7',
    commit: candidate,
    status: { implementation: 'complete', unit_test: 'passed', integration_test: 'passed', bdd_ui_test: 'passed', gate_verified: 'pending' },
    commands: [{ command: `node tools/verify_wp1_7_closure.mjs ${candidate} --preflight`, result: 'passed', artifact: preflightArtifact }],
    limitations: ['WP1.7 exact-candidate verification is pending; WP7.2 and WP8 remain outstanding.'],
    reviewer: 'Pending final exact-candidate verification.',
  };
}

describe('WP1.7 exact-candidate evidence finalization', () => {
  it('marks the gate passed and records a final proof only after verification succeeds', () => {
    const pending = pendingRecord();
    const finalized = finalizeWp17Evidence({
      record: pending,
      candidate,
      evidenceHead,
      finalArtifact,
      verificationPassed: true,
    });

    expect(pending.status.gate_verified).toBe('pending');
    expect(finalized.record.status.gate_verified).toBe('passed');
    expect(finalized.record.commands.at(-1)).toEqual({
      result: 'passed', command: `npm run verify:wp1.7 -- ${candidate} --finalize`, artifact: finalArtifact,
    });
    expect(finalized.record.limitations.some(item => /exact-candidate verification is pending/i.test(item))).toBe(false);
    expect(finalized.proof).toContain(`PASS REM-WP1.7 exact candidate ${candidate}; evidence HEAD ${evidenceHead}.`);
  });

  it('does not change pending evidence or emit a proof when validation failed', () => {
    const pending = pendingRecord();

    expect(() => finalizeWp17Evidence({
      record: pending,
      candidate,
      evidenceHead,
      finalArtifact,
      verificationPassed: false,
    })).toThrow(/cannot finalize WP1.7 evidence before validation passes/i);
    expect(pending.status.gate_verified).toBe('pending');
    expect(pending.commands).toHaveLength(1);
  });

  it('requires a passing preflight artifact bound to the same candidate', () => {
    const pending = pendingRecord();
    pending.commands[0]!.result = 'failed';

    expect(() => finalizeWp17Evidence({
      record: pending,
      candidate,
      evidenceHead,
      finalArtifact,
      verificationPassed: true,
    })).toThrow(/passing exact-candidate preflight/i);
    expect(pending.status.gate_verified).toBe('pending');
  });
});
