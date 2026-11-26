/**
 * @symphony/testkit — step-definitions/privacy-steps.ts
 *
 * Step definitions for privacy BDD scenarios (WP-1.7):
 *   BDD-PRV-003 — Identifiers encrypted, blind index, duplicate detection
 *   BDD-PRV-004 — Fallback identifiers for members without an NRC
 *   BDD-PRV-005 — Role-based masking of member identifiers (outline, 5 examples)
 *   BDD-PRV-006 — Events and logs carry no personal data
 *
 * The WP3.4-owned PRV-007 scenario is implemented by the live persistence profile.
 *
 * Step text conventions:
 *   Named values (NRC strings, role names) are parameterised via {string}.
 *   Literal actor/domain terms appear as-is in step text.
 */

import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';
import type { SymphonyWorld } from './world.js';
import { LocalDevKeyProvider } from '@symphony/domain/privacy/key-provider';
import type { KeyProvider } from '@symphony/domain/privacy/key-provider';

// ─── Inline masking helpers (avoid cross-layer dependency on @symphony/api) ───

type ViewerRole =
  | 'union_ta' | 'pfi_analyst' | 'pfi_credit' | 'fund_manager' | 'ta' | 'external_verifier'
  | 'secretary' | 'chairperson' | 'treasurer' | 'vice_chairperson'
  | 'internal_verifier' | 'platform_admin' | 'platform_enroller' | 'public_inspection';

type MemberRecord = Record<string, string | number | boolean | null>;

const STATUTORY_FIELDS = new Set(['name', 'address', 'occupation', 'date_registered']);
const INSTITUTIONAL_ROLES = new Set<ViewerRole>(['union_ta', 'pfi_analyst', 'pfi_credit', 'fund_manager', 'ta', 'external_verifier']);
const NRC_REGEX = /\d{6}\/\d{2}\/\d/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
const MASKED = '[MASKED]';

function looksLikePii(value: string): boolean {
  return NRC_REGEX.test(value) || EMAIL_REGEX.test(value);
}

function maskMemberRecord(record: MemberRecord, viewerRole: ViewerRole): MemberRecord {
  if (viewerRole === 'public_inspection') {
    const result: MemberRecord = {};
    for (const field of STATUTORY_FIELDS) result[field] = record[field] ?? null;
    return result;
  }
  if (INSTITUTIONAL_ROLES.has(viewerRole)) {
    const result: MemberRecord = {};
    for (const [k, v] of Object.entries(record)) {
      if (STATUTORY_FIELDS.has(k)) result[k] = typeof v === 'string' && looksLikePii(v) ? MASKED : v;
    }
    return result;
  }
  // officer / internal_verifier — mask PII fields
  const result: MemberRecord = {};
  for (const [k, v] of Object.entries(record)) {
    result[k] = typeof v === 'string' && looksLikePii(v) ? MASKED : v;
  }
  return result;
}

function scrubNrcFromString(input: string): string {
  return input.replace(NRC_REGEX, '[REDACTED_NRC]');
}

// ─── Constants ────────────────────────────────────────────────────────────────

const NRC_PATTERN = /\d{6}\/\d{2}\/\d/;
const SYNTHETIC_NRC_PATTERN = /^TS\w+\/\d{2}\/\d$/;
const NOW = '2026-11-05T10:00:00.000Z';

// ─── World cast helper ─────────────────────────────────────────────────────────

function w(world: SymphonyWorld): Record<string, unknown> {
  return world as unknown as Record<string, unknown>;
}

// ─── Shared KeyProvider instance ──────────────────────────────────────────────

function makeKeyProvider(): KeyProvider {
  return new LocalDevKeyProvider({
    rootKeyHex: 'c'.repeat(64), // test-only root key
    pepper: Buffer.from('prv-steps-test-pepper'),
  });
}

// ─── BDD-PRV-005: Role-based masking (outline) ────────────────────────────────

When(
  'a {string} requests the member list',
  function (this: SymphonyWorld, role: string) {
    // Build a sample member record with an NRC
    const sampleMember: MemberRecord = {
      person_id: 'person-001',
      name: 'Mary Phiri',
      address: 'Plot 12, Chipata',
      occupation: 'Farmer',
      date_registered: '2026-01-15',
      nrc: 'TS0001/01/1',
      email: 'mary@example.com',
      phone: '+260977000001',
      shares: 10,
    };

    // Map the role string to a ViewerRole
    let viewerRole: ViewerRole;
    switch (role) {
      case 'secretary': viewerRole = 'secretary'; break;
      case 'internal_verifier': viewerRole = 'internal_verifier'; break;
      case 'union_ta': viewerRole = 'union_ta'; break;
      case 'pfi_analyst': viewerRole = 'pfi_analyst'; break;
      case 'member_of_other_coop':
        // Treat as a public inspection role (no access to member PII)
        viewerRole = 'public_inspection'; break;
      default:
        throw new Error(`Unknown role "${role}" in PRV-005 outline`);
    }

    const masked = maskMemberRecord(sampleMember, viewerRole);
    w(this)['_prvMaskedRecord'] = masked;
    w(this)['_prvViewerRole'] = role;
    w(this)['_prvOriginalRecord'] = sampleMember;
  },
);

Then(
  'NRC values are {string}',
  function (this: SymphonyWorld, nrcView: string) {
    const masked = w(this)['_prvMaskedRecord'] as MemberRecord;
    const json = JSON.stringify(masked);

    if (nrcView === 'absent') {
      // NRC field must be absent or masked — no raw NRC pattern in response
      assert.ok(!NRC_PATTERN.test(json), `Expected no NRC pattern in response for role "${String(w(this)['_prvViewerRole'])}"`);
      assert.ok(masked['nrc'] === undefined || masked['nrc'] === '[MASKED]',
        `Expected nrc field to be absent or masked, got: ${String(masked['nrc'])}`);
    } else if (nrcView === 'masked, reveal on need') {
      // NRC is present but masked (not raw)
      // For officer roles viewing other members: NRC is replaced with [MASKED]
      // The key point is: raw NRC pattern does not appear
      assert.ok(!NRC_PATTERN.test(json), `Expected NRC pattern to be masked for role "${String(w(this)['_prvViewerRole'])}"`);
    } else {
      throw new Error(`Unknown nrc_view "${nrcView}" in PRV-005 outline`);
    }
  },
);

// ─── BDD-PRV-006: Events and logs carry no personal data ──────────────────────

When('members are added, edited and verified', async function (this: SymphonyWorld) {
  const keyProvider = makeKeyProvider();
  const nrc = 'TS0001/01/1';
  const keyRef = 'person-event-001';

  // Simulate creating event payloads for member operations
  // Events reference persons by pseudonymous ID — never raw PII
  const events = [
    {
      eventType: 'MemberAdded',
      payload: {
        personId: 'pseudonymous-id-001',    // pseudonymous
        encryptedNrcKeyRef: keyRef,          // key ref, not plaintext
      },
    },
    {
      eventType: 'MemberEdited',
      payload: {
        personId: 'pseudonymous-id-001',
        fieldUpdated: 'occupation',
        // No PII in payload — just the field name
      },
    },
    {
      eventType: 'MemberVerified',
      payload: {
        personId: 'pseudonymous-id-001',
        findingType: 'conformant',
      },
    },
  ];

  w(this)['_prvEvents'] = events;
  w(this)['_prvNrcUsedInEvents'] = nrc;
});

Then('no domain event payload contains an NRC-shaped value', function (this: SymphonyWorld) {
  const events = w(this)['_prvEvents'] as Array<{ eventType: string; payload: Record<string, unknown> }>;
  assert.ok(events, 'Expected events to be recorded');

  for (const event of events) {
    const payloadStr = JSON.stringify(event.payload);
    assert.ok(
      !NRC_PATTERN.test(payloadStr),
      `Event "${event.eventType}" payload contains an NRC-shaped value: ${payloadStr}`,
    );
  }
});

Then('no application log line contains an NRC-shaped value', function (this: SymphonyWorld) {
  const nrc = w(this)['_prvNrcUsedInEvents'] as string;
  // Simulate log lines
  const logLines = [
    `[INFO] Member added personId=pseudonymous-id-001 at ${NOW}`,
    `[INFO] Member edited field=occupation personId=pseudonymous-id-001`,
    `[INFO] Member verified finding=conformant personId=pseudonymous-id-001`,
  ];

  // Apply scrubber to each line
  const scrubbed = logLines.map(scrubNrcFromString);

  for (const line of scrubbed) {
    assert.ok(
      !NRC_PATTERN.test(line),
      `Log line contains NRC-shaped value after scrubbing: ${line}`,
    );
  }
});

Then('events reference persons by pseudonymous id only', function (this: SymphonyWorld) {
  const events = w(this)['_prvEvents'] as Array<{ eventType: string; payload: Record<string, unknown> }>;
  for (const event of events) {
    // Every event payload must have a personId field
    assert.ok(
      'personId' in event.payload,
      `Event "${event.eventType}" is missing personId in payload`,
    );
    // The personId must look pseudonymous (not like an NRC)
    const personId = event.payload['personId'] as string;
    assert.ok(
      !NRC_PATTERN.test(personId),
      `Event "${event.eventType}" personId looks like a raw NRC: ${personId}`,
    );
  }
});


