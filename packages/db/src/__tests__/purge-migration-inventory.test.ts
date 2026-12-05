import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const repositoryRoot = resolve(import.meta.dirname, '../../../..');
const migrationsDirectory = resolve(repositoryRoot, 'migrations');
const policyPath = resolve(repositoryRoot, 'evidence/phase1/purge-table-policy-matrix.json');

function migrationTables(): string[] {
  return readdirSync(migrationsDirectory)
    .filter((name) => name.endsWith('.sql'))
    .flatMap((name) => {
      const sql = readFileSync(resolve(migrationsDirectory, name), 'utf8');
      return [...sql.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?symphony\.([a-z_][a-z0-9_]*)/gi)]
        .map((match) => match[1]!.toLowerCase());
    });
}

describe('purge migration inventory', () => {
  it('classifies every table created by the current migration set exactly once', () => {
    const policy = JSON.parse(readFileSync(policyPath, 'utf8')) as {
      delete_tables: { table: string }[];
      preserve_tables: string[];
      planned_preserve_tables: { table: string }[];
      audit_ledger: { table: string };
    };
    const created = migrationTables();
    const classified = [
      ...policy.delete_tables.map(({ table }) => table),
      ...policy.preserve_tables,
      ...policy.planned_preserve_tables.map(({ table }) => table),
      policy.audit_ledger.table,
    ];

    expect(created).toContain('purge_audit');
    expect(new Set(created).size).toBe(created.length);
    expect(new Set(classified).size).toBe(classified.length);
    expect([...created].sort()).toEqual([...classified].sort());
  });
});
