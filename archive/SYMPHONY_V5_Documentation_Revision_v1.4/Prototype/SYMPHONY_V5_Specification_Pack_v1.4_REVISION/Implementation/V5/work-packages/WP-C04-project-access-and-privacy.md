# WP-C04 — Project access and independent-project privacy

**Status:** Proposed  
**Increment:** C — Site, project and assignment  
**Dependencies:** WP-C02 and WP-C03 accepted  
**Owner decision required:** Yes, for exact projection fields/aggregation and any SDD-OD-03 policy items

## Outcome

The system enforces project-scoped access. Cooperative membership does not grant access to an independent farmer project. Any cooperative observation of an independent project uses a separate, purpose-limited, read-only grant or projection.

## Source requirements

- V5 PRS WF-02, §§7–10, §12–13.
- V5 SDD §§4.3, 8.2–8.3, 9.4, 11–12 and 15.
- BRD Addendum 01 §§2–5.

## Mandatory invariants

- Deny by default.
- Project assignment and owner authority are distinct access dimensions.
- Cooperative membership alone never authorises independent-project source access.
- A projection has an explicit purpose, permitted data classes, scope, period, expiry/revocation and audit history.
- A projection is read-only and does not expose raw source records unless a separate approved authority permits it.
- A TA case does not grant general account browsing. It grants only the approved case scope.
- Masking and purpose limitation are enforced server-side.

## Files and symbols

Inspect existing policy engine, capacity service, workspace context, consent service, masking serializer, institutional read-scope repository and route tests. Extend existing authorization and privacy paths. Do not create a parallel permission engine. Any change to authorization, RLS, consent or PII paths requires explicit approval before implementation.

## Tests

- Cooperative cannot read independent-project source records by membership alone.
- Valid projection returns only approved summary fields and purpose scope.
- Projection expiry/revocation removes access.
- TA case access is limited to the assigned case and approved records.
- Exports require explicit permission and produce an audit event.
- Field masking prevents unnecessary personal/financial data disclosure.
- Cross-tenant and cross-project queries are denied.
- Access decisions are logged without PII.

## Completion gate

All project reads and exports enforce server-side scope. Privacy and masking tests pass. No direct private-account browsing path is introduced. Open projection-field decisions remain blocked until owner approval.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
