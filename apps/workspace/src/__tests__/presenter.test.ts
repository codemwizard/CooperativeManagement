/**
 * apps/workspace/src/__tests__/presenter.test.ts
 *
 * Presenter unit tests — WP-1.9.3
 *
 * presenterTest_noSnakeCaseInOutput: no _ in any output text
 * presenterTest_noBannedWords: "compliant", "certified" (without authority),
 *   bare "Verified" must not appear in any presenter output.
 */

import { describe, it, expect } from 'vitest';
import { presentEvidence, type EvidenceStanding } from '../presenters/present-evidence.js';
import { presentRequirement, type RequirementStatus } from '../presenters/present-requirement.js';
import { presentWorkspaceContexts, selectWorkspaceContext, workspacePageTitle, type PresentedWorkspaceContext } from '../presenters/present-workspace-context.js';
import { publishUiTelemetry, UI_TELEMETRY_EVENT } from '../telemetry/ui-telemetry.js';
import type { WorkspaceContextFactsContract } from '@symphony/contracts';

describe('privacy-safe workspace UI telemetry', () => {
  it('emits only an allowlisted screen category and timestamp, never path identifiers', () => {
    const stream = new EventTarget();
    let captured: unknown;
    stream.addEventListener(UI_TELEMETRY_EVENT, (event) => {
      captured = (event as CustomEvent).detail;
    });
    publishUiTelemetry('/coop/00000000-0000-4000-8000-000000000001/evidence?member=private', stream);
    expect(captured).toEqual({
      event: 'workspace.screen_viewed',
      screen: 'evidence',
      occurredAt: expect.any(String),
    });
    expect(JSON.stringify(captured)).not.toContain('00000000-0000-4000-8000-000000000001');
    expect(JSON.stringify(captured)).not.toContain('member=private');
  });

  it('does not expose an unrecognized route as telemetry', () => {
    expect(publishUiTelemetry('/coop/private-organization-id/private-route', new EventTarget()).screen).toBe('overview');
  });
});

describe('workspace page title routing', () => {
  it('labels the post-login /workspace root as Overview when a cooperative context supplies a scoped base path', () => {
    const context = {
      id: 'secretary:appointment-1', persona: 'secretary', label: 'Secretary', organizationId: 'coop-1',
      organizationName: 'Example Cooperative', scopeOrganizationIds: [], scopeMode: 'tenant',
      navigation: [{ label: 'Overview', path: 'overview' }],
    } as unknown as PresentedWorkspaceContext;
    expect(workspacePageTitle(context.navigation, '/workspace', '/coop/coop-1')).toBe('Overview');
  });

  it('uses the selected navigation label for a scoped route and preserves not-found titles for unknown routes', () => {
    const navigation = [{ label: 'Overview', path: 'overview' }, { label: 'Evidence register', path: 'evidence' }];
    expect(workspacePageTitle(navigation, '/coop/coop-1/evidence', '/coop/coop-1')).toBe('Evidence register');
    expect(workspacePageTitle(navigation, '/coop/coop-1/missing', '/coop/coop-1')).toBe('Page not found');
  });
});

const ALL_EVIDENCE_STANDINGS: EvidenceStanding[] = [
  'asserted',
  'supported',
  'awaiting_duty_submission',
  'draft_submitted',
  'approved_official',
  'verified_internal',
  'held_draft',
  'disputed',
  'pending',
  'not_applicable',
];

const ALL_REQUIREMENT_STATUSES: RequirementStatus[] = [
  'not_implemented',
  'specified',
  'in_progress',
  'available',
];

/** Collect all presenter output strings */
function allEvidenceTexts(): string[] {
  return ALL_EVIDENCE_STANDINGS.flatMap((s) => {
    const p = presentEvidence(s);
    return [p.text, p.ariaDescription];
  });
}

function allRequirementTexts(): string[] {
  return ALL_REQUIREMENT_STATUSES.flatMap((s) => {
    const p = presentRequirement(s);
    return [p.text, p.ariaDescription];
  });
}

describe('presenterTest_noSnakeCaseInOutput', () => {
  it('evidence presenter output contains no snake_case (underscore) text', () => {
    for (const text of allEvidenceTexts()) {
      expect(text, `Snake-case found in: "${text}"`).not.toMatch(/_/);
    }
  });

  it('requirement presenter output contains no snake_case (underscore) text', () => {
    for (const text of allRequirementTexts()) {
      expect(text, `Snake-case found in: "${text}"`).not.toMatch(/_/);
    }
  });
});

describe('presenterTest_noBannedWords', () => {
  const allTexts = [...allEvidenceTexts(), ...allRequirementTexts()];

  it('no output contains the word "compliant"', () => {
    for (const text of allTexts) {
      expect(text.toLowerCase(), `"compliant" found in: "${text}"`).not.toContain('compliant');
    }
  });

  it('no output contains "certified" without an authority qualifier', () => {
    // "certified" bare (not followed by " by" or " under") is banned
    for (const text of allTexts) {
      const lower = text.toLowerCase();
      if (lower.includes('certified')) {
        // Must be followed by a qualifier
        expect(
          lower,
          `Bare "certified" (without authority) found in: "${text}"`,
        ).toMatch(/certified\s+(by|under|through)/);
      }
    }
  });

  it('no output contains a bare "Verified" (title-case, without scope/verifier)', () => {
    // Bare "Verified" alone as a word is banned.
    // "Cooperative-verified" is allowed; "Verified" as a standalone word is not.
    for (const text of allTexts) {
      // Check for the word "Verified" or "verified" standing alone (not part of a compound like "Cooperative-verified")
      const bareVerified = /(?<![a-z-])verified(?![a-z-])/i;
      if (bareVerified.test(text)) {
        // It is allowed only if immediately preceded by a noun/scope (hyphenated)
        const isCompound = /\w+-verified/i.test(text);
        expect(
          isCompound,
          `Bare "Verified" found in: "${text}" — must be compound like "Cooperative-verified"`,
        ).toBe(true);
      }
    }
  });
});

describe('workspace context selection', () => {
  const context = (id: string, organizationId: string | null, paths: string[], scope: string[] = []): PresentedWorkspaceContext => ({
    id,
    persona: id.startsWith('programme_manager') ? 'programme_manager' : id.startsWith('pfi_analyst') ? 'pfi_analyst' : 'cooperative_member',
    label: id,
    organizationId,
    organizationName: null,
    scopeOrganizationIds: scope,
    scopeMode: 'organization',
    navigation: paths.map((path) => ({ label: path, path })),
  });

  it('restores a programme manager selected at the workspace root from the URL', () => {
    const member = context('cooperative_member:member-1', 'coop-1', ['overview']);
    const manager = context('programme_manager:role-1', null, ['pipeline', 'cohort']);
    expect(selectWorkspaceContext([member, manager], {
      requestedContextId: manager.id,
      pathname: '/workspace',
    })).toBe(manager);
  });

  it('selects an authorized cooperative at its root even when it is not the first context', () => {
    const firstCooperative = context('member:coop-1', 'coop-1', ['overview', 'governance']);
    const secondCooperative = context('member:coop-2', 'coop-2', ['overview', 'governance']);
    expect(selectWorkspaceContext([firstCooperative, secondCooperative], {
      cooperativeId: 'coop-2',
      pathname: '/coop/coop-2',
    })).toBe(secondCooperative);
  });

  it('does not restore a URL context that is outside the requested cooperative scope', () => {
    const firstCooperative = context('member:coop-1', 'coop-1', ['overview']);
    const secondCooperative = context('member:coop-2', 'coop-2', ['overview']);
    expect(selectWorkspaceContext([firstCooperative, secondCooperative], {
      requestedContextId: firstCooperative.id,
      cooperativeId: 'coop-2',
      pathname: '/coop/coop-2',
    })).toBe(secondCooperative);
  });

  it('maps a trusted PFI role only when it has an explicit cooperative scope', async () => {
    const { presentWorkspaceContexts } = await import('../presenters/present-workspace-context.js');
    const pfi = presentWorkspaceContexts({
      tenantId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
      userId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
      resolvedAt: '2026-11-25T10:00:00.000Z', personId: null,
      facts: [{
        sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b9d9039', kind: 'institutional_role', authority: 'pfi_analyst',
        organizationId: '3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', organizationName: 'Synthetic Finance Institution',
        organizationKind: 'financial_institution', personId: null, membershipId: null,
        scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'delegated_organizations',
        sourceRef: 'synthetic-pfi-scope-fixture', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
      }],
    });
    expect(pfi).toHaveLength(1);
    expect(pfi[0]).toMatchObject({
      persona: 'pfi_analyst',
      scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'],
      navigation: [{ path: 'institutional-findings' }, { path: 'capability-gaps' }],
    });
    expect(selectWorkspaceContext(pfi, {
      requestedContextId: pfi[0]!.id,
      pathname: '/coop/6f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039/institutional-findings',
      cooperativeId: '6f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
    })).toBeUndefined();
  });

  it('keeps Members out of chairperson and internal verifier navigation', () => {
    const shared: WorkspaceContextFactsContract = {
      tenantId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
      userId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
      resolvedAt: '2026-11-25T10:00:00.000Z',
      personId: null,
      facts: [
        {
          sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b9d9039', kind: 'appointment', authority: 'chairperson',
          organizationId: '3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', organizationName: 'Synthetic Cooperative',
          organizationKind: 'cooperative', personId: null, membershipId: null,
          scopeOrganizationIds: ['3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'organization',
          sourceRef: 'synthetic-chairperson', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
        },
        {
          sourceId: '5f15a1b0-8c9c-4a4f-a0b6-4c3a0b9d9039', kind: 'capacity', authority: 'internal_verifier',
          organizationId: '3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', organizationName: 'Synthetic Cooperative',
          organizationKind: 'cooperative', personId: null, membershipId: null,
          scopeOrganizationIds: ['3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'organization',
          sourceRef: 'synthetic-verifier', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
        },
      ],
    };
    const contexts = presentWorkspaceContexts(shared);
    const chairperson = contexts.find((context) => context.persona === 'chairperson');
    const verifier = contexts.find((context) => context.persona === 'internal_verifier');
    expect(chairperson).toBeDefined();
    expect(verifier).toBeDefined();
    expect(chairperson!.navigation.map((item) => item.label)).not.toContain('Members');
    expect(verifier!.navigation.map((item) => item.label)).not.toContain('Members');
  });
});

