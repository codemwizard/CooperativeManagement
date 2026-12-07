/**
 * Unit tests for OutboxWorker's polling algorithm (INV-018, AUD-016).
 *
 * The Phase 1 database contract intentionally denies the application role
 * direct SELECT/UPDATE access to event_outbox. The restricted-role database
 * suite verifies that security boundary. These tests therefore isolate the
 * worker's query/transition behavior behind a small Kysely-shaped fake rather
 * than installing temporary RLS policies or running as a table owner.
 */

import { describe, expect, it } from 'vitest';
import type { Kysely } from 'kysely';
import type { SymphonyDatabase } from '@symphony/db';
import { OutboxWorker } from '../outbox-worker.js';

interface OutboxRow {
  id: string;
  event_id: string;
  status: string;
  created_at: Date;
  delivered_at: Date | null;
}

function makeDatabase(rows: OutboxRow[], afterSelect?: () => void): Kysely<SymphonyDatabase> {
  const selectConditions: Array<[string, unknown]> = [];
  const updateConditions: Array<[string, unknown]> = [];
  let updateId: string | undefined;

  const db = {
    selectFrom(table: string) {
      expect(table).toBe('symphony.event_outbox');
      return {
        selectAll() { return this; },
        where(column: string, operator: string, value: unknown) {
          if (operator === 'is') value = null;
          selectConditions.push([column, value]);
          return this;
        },
        async execute() {
          const selected = rows.filter(row =>
            selectConditions.every(([column, value]) => row[column as keyof OutboxRow] === value),
          );
          afterSelect?.();
          return selected;
        },
      };
    },
    updateTable(table: string) {
      expect(table).toBe('symphony.event_outbox');
      return {
        set(values: Partial<OutboxRow>) { return { ...this, values }; },
        where(column: string, operator: string, value: unknown) {
          if (operator === 'is') value = null;
          if (column === 'id') updateId = String(value);
          updateConditions.push([column, value]);
          return this;
        },
        async executeTakeFirst() {
          const row = rows.find(candidate => candidate.id === updateId);
          const matches = row && updateConditions.every(([column, value]) => row[column as keyof OutboxRow] === value);
          if (matches && row) {
            row.status = 'delivered';
            row.delivered_at = new Date();
            return { numUpdatedRows: 1n };
          }
          return { numUpdatedRows: 0n };
        },
      };
    },
  };
  return db as unknown as Kysely<SymphonyDatabase>;
}

describe('OutboxWorker', () => {
  it('returns a pending record after atomically marking it delivered', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const rows: OutboxRow[] = [{
      id: 'outbox-1', event_id: 'event-1', status: 'pending', created_at: createdAt, delivered_at: null,
    }];

    const result = await new OutboxWorker(makeDatabase(rows)).poll();

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: 'outbox-1', eventId: 'event-1', status: 'delivered', createdAt,
    });
    expect(result[0]?.deliveredAt).toBeInstanceOf(Date);
    expect(rows[0]).toMatchObject({ status: 'delivered' });
    expect(rows[0]?.delivered_at).toBeInstanceOf(Date);
  });

  it('does not return a record that was already delivered', async () => {
    const rows: OutboxRow[] = [{
      id: 'outbox-1', event_id: 'event-1', status: 'delivered',
      created_at: new Date('2026-01-01T00:00:00.000Z'), delivered_at: new Date('2026-01-02T00:00:00.000Z'),
    }];

    const result = await new OutboxWorker(makeDatabase(rows)).poll();

    expect(result).toHaveLength(0);
  });

  it('does not report a record another poller delivered after selection', async () => {
    const rows: OutboxRow[] = [{
      id: 'outbox-1', event_id: 'event-1', status: 'pending',
      created_at: new Date('2026-01-01T00:00:00.000Z'), delivered_at: null,
    }];

    const result = await new OutboxWorker(makeDatabase(rows, () => {
      rows[0]!.status = 'delivered';
      rows[0]!.delivered_at = new Date('2026-01-02T00:00:00.000Z');
    })).poll();

    expect(result).toHaveLength(0);
  });
});
