import { describe, expect, it } from 'vitest';
import { reconcileAllocationLines, toMinorUnits } from '../shared-allocation.js';

describe('WP-V5-03 exact shared allocation', () => {
  it('uses integer minor units for money and reconciles without floating-point rounding', () => {
    expect(toMinorUnits('12.34')).toBe(1234n);
    expect(toMinorUnits('12.3')).toBe(1230n);
    expect(() => toMinorUnits('12.345')).toThrow(/minor units/i);
    expect(reconcileAllocationLines({ amount: '10.01', unit: 'USD', basis: 'direct', lines: [
      { amount: '4.01', unit: 'USD' }, { amount: '6.00', unit: 'USD' },
    ] })).toMatchObject({ reconciled: true, residual: '0.00' });
  });

  it('keeps non-money residuals visible and rejects mixed units or missing basis', () => {
    expect(reconcileAllocationLines({ amount: '10.000', unit: 'kg', basis: 'quantity', lines: [
      { amount: '9.750', unit: 'kg' },
    ] })).toMatchObject({ reconciled: false, residual: '0.250', unit: 'kg' });
    expect(() => reconcileAllocationLines({ amount: '10.000', unit: 'kg', basis: 'quantity', lines: [
      { amount: '10.000', unit: 'litre' },
    ] })).toThrow(/unit/i);
    expect(() => reconcileAllocationLines({ amount: '10.00', unit: 'USD', basis: '', lines: [] })).toThrow(/basis/i);
  });

  it('rejects negative or malformed source values and allocations', () => {
    expect(() => reconcileAllocationLines({ amount: '-1.00', unit: 'USD', basis: 'direct', lines: [] })).toThrow(/non-negative/i);
    expect(() => reconcileAllocationLines({ amount: 'x', unit: 'USD', basis: 'direct', lines: [] })).toThrow(/amount/i);
  });
});
