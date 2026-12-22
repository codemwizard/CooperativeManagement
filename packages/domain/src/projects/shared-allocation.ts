export interface AllocationLineAmount {
  readonly amount: string;
  readonly unit: string;
}

export interface ReconcileAllocationInput {
  readonly amount: string;
  readonly unit: string;
  readonly basis: string;
  readonly lines: readonly AllocationLineAmount[];
}

export interface AllocationReconciliation {
  readonly reconciled: boolean;
  readonly source: string;
  readonly allocated: string;
  readonly residual: string;
  readonly unit: string;
  readonly basis: string;
}

function decimalParts(value: string, maximumFractionDigits: number): { units: bigint; scale: number; fractionDigits: number } {
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) throw new Error('Allocation amount must be a non-negative decimal string.');
  const [whole = '', fraction = ''] = value.split('.');
  if (fraction.length > maximumFractionDigits) throw new Error(`Allocation amount exceeds ${maximumFractionDigits} decimal places.`);
  const scale = 10n ** BigInt(maximumFractionDigits);
  return { units: BigInt(whole) * scale + BigInt((fraction + '0'.repeat(maximumFractionDigits)).slice(0, maximumFractionDigits) || '0'), scale: maximumFractionDigits, fractionDigits: fraction.length };
}

function formatUnits(value: bigint, precision: number): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const factor = 10n ** BigInt(precision);
  const whole = absolute / factor;
  if (precision === 0) return `${negative ? '-' : ''}${whole}`;
  const fraction = String(absolute % factor).padStart(precision, '0');
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

export function toMinorUnits(amount: string): bigint {
  try {
    return decimalParts(amount, 2).units;
  } catch {
    throw new Error('Money amount must use integer minor units with at most two decimal places.');
  }
}

export function reconcileAllocationLines(input: ReconcileAllocationInput): AllocationReconciliation {
  const unit = input.unit.trim();
  const basis = input.basis.trim();
  if (!unit) throw new Error('Allocation unit is required.');
  if (!basis) throw new Error('Allocation basis is required.');
  if (!['quantity', 'time', 'usage', 'percentage', 'direct', 'approved_custom'].includes(basis)) throw new Error('Allocation basis is not recognized.');
  const money = /^[A-Z]{3}$/.test(unit);
  const precision = money ? 2 : 8;
  const source = decimalParts(input.amount, precision);
  let allocatedUnits = 0n;
  for (const line of input.lines) {
    if (line.unit.trim() !== unit) throw new Error('Allocation line unit must match the source unit.');
    allocatedUnits += decimalParts(line.amount, precision).units;
  }
  const residualUnits = source.units - allocatedUnits;
  const displayPrecision = Math.max(source.fractionDigits, ...input.lines.map((line) => decimalParts(line.amount, precision).fractionDigits), money ? 2 : 0);
  const divisor = 10n ** BigInt(precision - displayPrecision);
  const sourceDisplay = formatUnits(source.units / divisor, displayPrecision);
  const allocatedDisplay = formatUnits(allocatedUnits / divisor, displayPrecision);
  const residualDisplay = formatUnits(residualUnits / divisor, displayPrecision);
  return { reconciled: residualUnits === 0n, source: sourceDisplay, allocated: allocatedDisplay, residual: residualDisplay, unit, basis };
}
