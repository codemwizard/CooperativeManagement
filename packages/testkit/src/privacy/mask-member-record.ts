export type ViewerRole =
  | 'union_ta' | 'pfi_analyst' | 'pfi_credit' | 'fund_manager' | 'ta' | 'external_verifier'
  | 'secretary' | 'chairperson' | 'treasurer' | 'vice_chairperson'
  | 'internal_verifier' | 'platform_admin' | 'platform_enroller' | 'public_inspection';

export type MemberRecord = Record<string, string | number | boolean | null>;

const statutoryFields = new Set(['name', 'address', 'occupation', 'date_registered']);
const institutionalRoles = new Set<ViewerRole>(['union_ta', 'pfi_analyst', 'pfi_credit', 'fund_manager', 'ta', 'external_verifier']);
const numericNrcPattern = /\d{6}\/\d{2}\/\d/;
const syntheticNrcPattern = /TS\w+\/\d{2}\/\d/i;
const emailPattern = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
const masked = '[MASKED]';

function containsPersonalIdentifier(value: string): boolean {
  return numericNrcPattern.test(value) || syntheticNrcPattern.test(value) || emailPattern.test(value);
}

export function maskMemberRecord(record: MemberRecord, viewerRole: ViewerRole): MemberRecord {
  if (viewerRole === 'public_inspection') {
    const result: MemberRecord = {};
    for (const field of statutoryFields) result[field] = record[field] ?? null;
    return result;
  }
  if (institutionalRoles.has(viewerRole)) {
    const result: MemberRecord = {};
    for (const [key, value] of Object.entries(record)) {
      if (statutoryFields.has(key)) result[key] = typeof value === 'string' && containsPersonalIdentifier(value) ? masked : value;
    }
    return result;
  }
  const result: MemberRecord = {};
  for (const [key, value] of Object.entries(record)) {
    result[key] = typeof value === 'string' && containsPersonalIdentifier(value) ? masked : value;
  }
  return result;
}
