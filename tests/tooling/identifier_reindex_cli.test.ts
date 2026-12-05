import { describe, expect, it } from 'vitest';
import { assertRestrictedIdentifierReindexRole, parseIdentifierReindexArguments, summarizeIdentifierReindexBatches } from '../../tools/reindex_identifier_indexes.js';

describe('identifier index re-index command arguments', () => {
  const tenantId = '9bd2f8f8-53e9-478a-a52e-1da221da8000';

  it('requires one tenant and a supported old OpenBao HMAC version', () => {
    expect(parseIdentifierReindexArguments([tenantId, 'openbao-hmac-v1'], 'openbao-hmac-v2')).toEqual({
      tenantId,
      retiringVersion: 'openbao-hmac-v1',
      batchSize: 100,
    });
  });

  it('accepts only bounded batches and rejects malformed or active-version arguments', () => {
    expect(parseIdentifierReindexArguments([tenantId, 'openbao-hmac-v1', '500'], 'openbao-hmac-v2').batchSize).toBe(500);
    for (const args of [
      [],
      ['not-a-uuid', 'openbao-hmac-v1'],
      [tenantId, 'openbao-transit-v1'],
      [tenantId, 'openbao-hmac-v1', '0'],
      [tenantId, 'openbao-hmac-v1', '501'],
      [tenantId, 'openbao-hmac-v1', '1.5'],
      [tenantId, 'openbao-hmac-v1', '10', 'unexpected'],
    ]) expect(() => parseIdentifierReindexArguments(args, 'openbao-hmac-v2')).toThrow();
    expect(() => parseIdentifierReindexArguments([tenantId, 'openbao-hmac-v2'], 'openbao-hmac-v2')).toThrow(/active/);
  });
});

describe('identifier re-index database role guard', () => {
  it('accepts only the non-superuser non-BYPASSRLS symphony_app role', () => {
    expect(() => assertRestrictedIdentifierReindexRole({ current_user: 'symphony_app', rolsuper: false, rolbypassrls: false })).not.toThrow();
    for (const row of [
      { current_user: 'postgres', rolsuper: true, rolbypassrls: true },
      { current_user: 'other_app', rolsuper: false, rolbypassrls: false },
      { current_user: 'symphony_app', rolsuper: false, rolbypassrls: true },
      { current_user: 'symphony_app', rolsuper: true, rolbypassrls: false },
    ]) expect(() => assertRestrictedIdentifierReindexRole(row)).toThrow(/symphony_app/);
  });
});

describe('identifier re-index batch summary', () => {
  it('counts processed batches and omits the terminal empty probe', () => {
    expect(summarizeIdentifierReindexBatches([1, 1, 0])).toEqual({ rowsReindexed: 2, batches: 2 });
    expect(summarizeIdentifierReindexBatches([0])).toEqual({ rowsReindexed: 0, batches: 1 });
    expect(() => summarizeIdentifierReindexBatches([1, -1, 0])).toThrow(/non-negative integer/);
  });
});
