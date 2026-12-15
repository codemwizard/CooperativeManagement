# WP-B01 — Person identity and cooperative membership

**Status:** Proposed  
**Increment:** B — Membership and profile  
**Dependencies:** WP-A01 accepted  
**Owner decision required:** Yes, for unresolved identity matching and membership approval policy

## Outcome

An authorised cooperative officer can enrol a person. The system matches or creates one person identity and records the cooperative membership application, approval and effective dates. Membership remains separate from account, enterprise and project assignment.

## Source requirements

- V5 PRS §§4.1, 4.3, 5.1, WF-01, §§7–9, 13–16 and mandatory member/project scenarios in §15.1.
- V5 SDD §§4.1, 4.3, 6–8 and 15.
- ADR-SDD-002.
- BRD Addendum 01 §§2 and 4.

## Scope

- Privacy-safe person identity matching and duplicate review.
- Cooperative membership application, approval, effective dates and lifecycle.
- Consent, provenance and audit history.
- Member register and membership status presentation.

Do not implement member enterprise-profile creation in this card; that is WP-B02. Do not create a project, site, activity area or project assignment.

## Mandatory invariants

- Person, user account, enterprise and membership are distinct records.
- One person may have multiple cooperative memberships where authorised.
- Membership does not imply project participation or project access.
- Enrolment creates no project, site, activity area or project assignment.
- Duplicate identity checks use protected identifiers. Do not expose raw NRC/passport values in logs or events.
- A failed command leaves no partial membership state.

## Files and symbols to inspect

Verify exact paths and symbols before coding:

- `packages/domain/src/identity/` — existing identity services.
- `packages/domain/src/privacy/identifier-blind-index.ts` — protected duplicate-check foundation.
- `packages/contracts/src/` — existing auth and workspace contracts.
- `packages/db/src/repositories/postgres-identifier-repository.ts` — existing identifier persistence.
- `apps/api/src/routes/members.ts` and `apps/api/src/member-mutation-repository.ts` — existing member API path.
- `apps/api/src/routes/workspace-context.ts` and its repository — trusted workspace context.
- `apps/workspace/src/routes/MembersPage.tsx` — existing member interface.
- Relevant migration files and tests. Do not edit existing migrations.

New domain files may be needed under `packages/domain/src/organization/`; create only those required by the approved design.

## Tests

- Create/match person identity without duplicate creation.
- Duplicate review is privacy-safe.
- Membership application and approval record correct status and dates.
- Membership is independent of account and enterprise identity.
- Enrolment creates no project, site, activity area or assignment; assert domain and persistence state.
- A member remains enrolled when no project exists.
- Membership suspension/end does not delete person identity or project history.
- Cross-tenant access is denied.
- Idempotent replay does not duplicate identity or membership.
- Persistence failure rolls back the complete command.

## Completion gate

The person/membership journey passes through domain, persistence, contracts/API, workspace and tests. The member register shows membership separately from project assignment. No project-related write occurs during enrolment. Traceability is current and the human owner accepts the card.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
