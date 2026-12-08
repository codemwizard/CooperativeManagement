import { describe, expect, it } from 'vitest';
import { maskMemberRecord } from '../privacy/mask-member-record.js';

describe('synthetic member identifier masking', () => {
  it('masks synthetic and numeric NRCs for cooperative officers', () => {
    const synthetic = maskMemberRecord({ name: 'Synthetic member', nrc: 'TS0001/01/1' }, 'secretary');
    const numeric = maskMemberRecord({ name: 'Synthetic member', nrc: '123456/78/1' }, 'internal_verifier');

    expect(synthetic.nrc).toBe('[MASKED]');
    expect(numeric.nrc).toBe('[MASKED]');
  });

  it('omits identifiers for institutional and public inspection audiences', () => {
    const record = { name: 'Synthetic member', nrc: 'TS0001/01/1', email: 'member@example.invalid' };

    expect(maskMemberRecord(record, 'union_ta')).not.toHaveProperty('nrc');
    expect(maskMemberRecord(record, 'public_inspection')).not.toHaveProperty('nrc');
  });
});
