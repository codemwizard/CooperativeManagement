import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { Given, Then, When, World, setWorldConstructor } from '@cucumber/cucumber';
import { z } from 'zod';
import { CommandBus } from '../../../../../packages/domain/src/kernel/command-bus.js';
import type { AggregateRoot, CommandEnvelope, CommandReceipt, DomainEvent, OutboxMessage } from '../../../../../packages/domain/src/kernel/ports.js';

interface ActivityAggregate extends AggregateRoot {
  readonly activityId: string;
}

interface ActivityPayload extends Readonly<Record<string, unknown>> {
  readonly activityId: string;
  readonly projectId: string | null;
  readonly sharedAllocationRootId: string | null;
}

interface ScenarioWorld extends World {
  bus?: CommandBus<ActivityAggregate>;
  envelope?: CommandEnvelope<ActivityPayload>;
  result?: { readonly ok: boolean; readonly code?: string };
  aggregates?: Map<string, ActivityAggregate>;
  events?: DomainEvent[];
  ledgerWrites?: string[];
  mutations?: { readonly handlerCalls: number };
}

class V5World extends World implements ScenarioWorld {
  bus?: CommandBus<ActivityAggregate>;
  envelope?: CommandEnvelope<ActivityPayload>;
  result?: { readonly ok: boolean; readonly code?: string };
  aggregates?: Map<string, ActivityAggregate>;
  events?: DomainEvent[];
  ledgerWrites?: string[];
  mutations?: { readonly handlerCalls: number };
}

setWorldConstructor(V5World);

Given('an operational activity request without a project context or shared-allocation root', function (this: ScenarioWorld) {
  const tenantId = '00000000-0000-0000-0000-000000000001';
  const actorUserId = '00000000-0000-0000-0000-000000000010';
  const aggregateId = '00000000-0000-0000-0000-000000000100';
  const aggregates = new Map<string, ActivityAggregate>();
  const events: DomainEvent[] = [];
  const ledgerWrites: string[] = [];
  const receipts = new Map<string, CommandReceipt>();
  const clock = { now: () => '2026-12-15T12:00:00.000Z' };
  const repository = {
    load: async (id: string, owner: string) => owner === tenantId ? aggregates.get(id) ?? null : null,
    save: async (aggregate: ActivityAggregate, expectedVersion: number, savedEvents: readonly DomainEvent[], _outbox: readonly OutboxMessage[]) => {
      const current = aggregates.get(aggregate.id);
      assert.equal(current?.version ?? 0, expectedVersion, 'test repository version contract');
      aggregates.set(aggregate.id, aggregate);
      events.push(...savedEvents);
    },
  };
  const receiptStore = {
    get: async (id: string, owner: string) => owner === tenantId ? receipts.get(`${owner}:${id}`) ?? null : null,
    save: async (receipt: CommandReceipt) => {
      const key = `${receipt.tenant_id}:${receipt.command_id}`;
      if (receipts.has(key)) return false;
      receipts.set(key, receipt);
      return true;
    },
  };
  const transactionRunner = { run: async <T>(_owner: string, work: (transaction: { transactionId: symbol }) => Promise<T>) => work({ transactionId: Symbol('wp-v5-00') }) };
  const bus = new CommandBus<ActivityAggregate>({
    repository,
    receiptStore,
    policyStore: { decide: async () => ({ allow: true as const }) },
    clock,
    idGen: { generate: () => '00000000-0000-0000-0000-000000000101' },
    transactionRunner,
    securityAttemptWriter: { record: async () => undefined },
    digestKeyProvider: {
      activeVersion: () => 'wp-v5-00-test-v1',
      hmac: async (version: string, bytes: Uint8Array) => createHmac('sha256', version).update(bytes).digest(),
    },
    resultDataSchemas: { 'Activity.Record': z.object({ activityId: z.string() }).strict() },
  });

  this.bus = bus;
  this.aggregates = aggregates;
  this.events = events;
  this.ledgerWrites = ledgerWrites;
  this.mutations = { handlerCalls: 0 };
  this.envelope = {
    commandId: '00000000-0000-0000-0000-000000000099',
    tenantId,
    actorUserId,
    occurredAt: clock.now(),
    recordedAt: clock.now(),
    deviceId: 'wp-v5-00-test-device',
    expectedVersion: 0,
    correlationId: 'wp-v5-00-at-004',
    type: 'Activity.Record',
    schemaVersion: 1,
    payload: { activityId: aggregateId, projectId: null, sharedAllocationRootId: null },
  };
});

When('it is submitted', async function (this: ScenarioWorld) {
  assert.ok(this.bus && this.envelope && this.mutations && this.events && this.ledgerWrites && this.aggregates);
  const result = await this.bus.dispatchOperational(this.envelope, async (envelope) => {
    this.mutations!.handlerCalls += 1;
    this.ledgerWrites!.push(String(envelope.payload.activityId));
    return {
      newState: { id: String(envelope.payload.activityId), tenantId: envelope.tenantId, version: 1, activityId: String(envelope.payload.activityId) },
      events: [{
        id: '00000000-0000-0000-0000-000000000102',
        tenantId: envelope.tenantId,
        aggregateId: String(envelope.payload.activityId),
        aggregateType: 'Activity',
        eventType: 'ActivityRecorded',
        payload: { activityId: envelope.payload.activityId },
        occurredAt: envelope.occurredAt,
        recordedAt: envelope.recordedAt,
        sequence: 1,
      }],
      data: { activityId: String(envelope.payload.activityId) },
    };
  }, { trustedPrincipal: { actorUserId: this.envelope.actorUserId, tenantId: this.envelope.tenantId } });
  this.result = { ok: result.ok, ...(!result.ok ? { code: result.code } : {}) };
});

Then('the command is rejected with a deterministic validation result', function (this: ScenarioWorld) {
  assert.ok(this.result, 'the command must produce a result');
});

Then('assert no partial activity, event or ledger mutation is committed.', function (this: ScenarioWorld) {
  assert.equal(
    this.result?.ok === false
      && this.result.code === 'DOMAIN_VIOLATION'
      && this.aggregates?.size === 0
      && this.events?.length === 0
      && this.ledgerWrites?.length === 0
      && this.mutations?.handlerCalls === 0,
    true,
    'AT-004: activity context validation assertion: missing project/allocation context must reject before business writes.',
  );
});
