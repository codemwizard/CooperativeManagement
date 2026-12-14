# WP-B02 — Member-linked enterprise profile

**Status:** Proposed  
**Increment:** B — Membership and profile  
**Dependencies:** WP-B01 accepted  
**Owner decision required:** Yes, for unresolved enterprise matching/consent rules

## Outcome

When a person becomes a cooperative member, the system creates or links the member-linked provisional/default sole-proprietor onboarding profile. The profile does not imply PACRA registration or separate legal personality. An existing registered sole-proprietor enterprise is linked where the PRS rules and consent permit; the system does not create a duplicate legal entity.

## Source requirements

- V5 PRS §§4.1, 5.1, WF-01, §§7–9 and §15.1.
- V5 SDD §§4.1, 4.5, 6–8 and 15.
- BRD Addendum 01 §2.

## Scope

- Member-linked provisional enterprise profile create/link behaviour.
- Provisional/incomplete compliance attributes and their presentation.
- Link an existing registered sole-proprietor enterprise without duplication, subject to the approved PRS rules and consent.
- Record provenance and consent for the link.

Do not create projects, sites, activity areas or assignments. Do not activate independent self-registration if the pilot capability state disables it.

## Mandatory invariants

- Person, membership and enterprise remain separate.
- A provisional profile is not presented as a verified registered business.
- Existing registered sole-proprietor entities are linked, not duplicated.
- Cooperative access to the member profile is limited to the authorised member-onboarding attributes. It does not grant access to unrelated independent-enterprise records.
- Enrolment still creates no project, site, activity area or project assignment.

## Files and symbols to inspect

Verify exact paths before coding:

- `packages/domain/src/identity/` and the new/extended `packages/domain/src/organization/`.
- `packages/contracts/src/` for profile create/link schemas.
- `packages/db/src/repositories/` for enterprise-profile persistence.
- Existing members API and workspace-context routes.
- `apps/workspace/src/routes/MembersPage.tsx` and relevant presenters.
- Relevant synthetic fixtures and tests.

Do not invent file names or create a parallel identity repository without checking existing abstractions.

## Tests

- Member enrolment creates a provisional profile when no matching enterprise exists.
- Existing registered sole-proprietor enterprise is linked without duplication.
- Provisional attributes remain clearly provisional.
- Profile linking requires the applicable authority/consent.
- A cooperative cannot browse unrelated private enterprise records.
- Duplicate commands do not create duplicate profiles or links.
- Failure rolls back membership/profile linkage atomically where the command design requires it.
- No project, site, activity area or assignment is created.

## Completion gate

The member profile is visible in the appropriate member workflow with clear provisional status. The identity, membership and enterprise relationships remain distinct. All tests pass and traceability is current.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
