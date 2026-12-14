# WP-C03 — Explicit project assignment lifecycle

**Status:** Proposed  
**Increment:** C — Site, project and assignment  
**Dependencies:** WP-B01 and WP-C02 accepted  
**Owner decision required:** Yes, for SDD-OD-03 where assignment policy remains open

## Outcome

An authorised cooperative officer explicitly assigns selected members to a cooperative project. The project may have zero assignments. Each assignment records its own role, scope, effective dates and source authority. Assignment changes preserve history.

## Source requirements

- V5 PRS §§4.1–4.3, §5.3, WF-01, §8–9 and §15.1.
- V5 SDD §§4.3, 6–8, 11.3 and 15.
- ADR-SDD-002.
- BRD Addendum 01 §§2–5.

## Mandatory invariants

- Membership alone does not grant project access.
- The user selects each member. Never auto-select all members.
- A project can have zero assignments.
- A member can have zero, one or multiple project assignments.
- Each assignment has independent role, scope, status, start/end dates and source authority.
- Ending or suspending an assignment does not end membership.
- Historical activities retain their original actor and project attribution.
- Re-evaluate authority at command time and at offline sync time.

## Files and symbols

Inspect membership repository/contracts, project repository/domain, authority/capacity services, command composition, transaction repository, workspace member register and project setup screens. Add assignment domain, contracts, persistence, API and UI code only in the existing architectural layers. Any migration requires prior approval.

## Tests

- Project can be created with no assignments.
- Selecting a subset assigns only selected members.
- No auto-select-all behaviour exists in UI or API.
- Non-members cannot be assigned unless an approved PRS rule allows them.
- One member can be assigned to multiple projects.
- Assignment role/scope/effective dates are independently enforced.
- End/suspend assignment preserves membership and project history.
- Revoked assignment cannot authorise a later offline replay.
- Duplicate and concurrent assignment commands do not create duplicate or conflicting active assignments.
- Cross-tenant and wrong-cooperative assignment attempts fail.

## Completion gate

Assignment create/change/end journeys pass through domain, persistence, API and workspace. Assignment history is visible. Membership and assignment remain distinct. All security, replay and lifecycle tests pass.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
