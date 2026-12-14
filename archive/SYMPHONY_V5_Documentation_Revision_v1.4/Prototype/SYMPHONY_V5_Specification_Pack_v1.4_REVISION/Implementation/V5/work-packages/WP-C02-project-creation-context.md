# WP-C02 — Project creation with context-derived ownership

**Status:** Proposed  
**Increment:** C — Site, project and assignment  
**Dependencies:** WP-A01 and WP-C01 accepted  
**Owner decision required:** No for the stated ownership rule; ask if a new ownership-transfer case is proposed

## Outcome

An authorised user creates a project inside the active cooperative or independent-enterprise workspace. The server derives the project owner from trusted workspace context. The user selects one authorised site and records the project purpose and scope. The project may start with no member assignments.

## Source requirements

- V5 PRS §§4.2–4.3, §5.3, WF-01/WF-02, §11 and §15.1.
- V5 SDD §§1.3, 4.2–4.4, 6, 7.3, 8.2, 11.1–11.3 and 15.
- ADR-SDD-001 and ADR-SDD-003.
- BRD Addendum 01 §§2–5.

## Mandatory ownership rules

- Cooperative workspace: owner is the active cooperative. Do not show an owning-cooperative or organisation selector.
- Farmer enterprise workspace: owner is the active enterprise. Do not show an owner selector.
- Resolve owner on the server from authenticated workspace and authority context.
- The request schema must not accept a client-selected owner ID. Reject unknown owner fields under the strict contract.
- A project cannot be created in one cooperative and assigned to another cooperative or organisation.
- Ordinary project editing cannot transfer ownership. A future transfer requires a separate approved business process and audit model.
- A project references exactly one site. Check the owner's recorded site-use authority.
- A site may host multiple projects where each project has distinct owner, purpose, boundaries and resource attribution.
- Project creation does not create member assignments.

## Files and symbols

Inspect the workspace-context repository and contract, command envelope, command composition, authorization policy engine, existing API route conventions, database transaction/repository conventions and workspace navigation before choosing files.

Likely additions belong in `packages/domain/src/site-project/`, `packages/contracts/src/`, `packages/db/src/repositories/`, `apps/api/src/` and `apps/workspace/src/`. Add migrations only after approval. Do not create parallel command or authorization paths.

## Tests

- Cooperative context creates a project owned by that cooperative.
- Farmer enterprise context creates a project owned by that enterprise.
- The interface shows derived owner as read-only context and offers no owner selector.
- A client-supplied owner field is rejected by strict schema validation.
- A cooperative cannot create a project for another cooperative.
- A farmer cannot create a project for a cooperative from the farmer workspace.
- Missing site is rejected.
- Site outside the owner's authorised use scope is rejected.
- Project has exactly one site.
- Multiple projects may use the same site where authority permits.
- Project creation succeeds with zero assignments.
- Idempotent replay returns the original result without creating another project.
- Transaction failure leaves no partial project/event/outbox state.

## Completion gate

Both cooperative and farmer project-creation journeys pass through domain, persistence, API and workspace. Owner is server-derived. No owner selector exists. Site authority and exactly-one-site constraints pass. No assignment is created implicitly.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
