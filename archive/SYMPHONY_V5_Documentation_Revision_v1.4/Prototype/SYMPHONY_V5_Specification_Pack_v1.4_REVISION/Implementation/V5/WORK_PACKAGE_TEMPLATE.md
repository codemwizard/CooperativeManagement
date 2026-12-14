# WP-<ID> — <short capability name>

**Status:** Proposed / Approved / In progress / Tested / Accepted / Blocked  
**Increment:** <A–I>  
**Dependencies:** <work-package IDs>  
**Owner decision required:** Yes / No

## 1. Outcome

State the user-visible or enabling outcome. Use direct, testable language.

## 2. Source requirements

List exact BRD section/addendum, PRS requirement/workflow/acceptance IDs and SDD sections/ADRs. Quote no requirement from an obsolete implementation plan as V5 authority.

## 3. Scope

### In scope

- ...

### Out of scope

- ...

## 4. Preconditions and dependencies

List required prior work packages, feature flags, services, test databases and owner decisions.

## 5. Files and symbols

| Action | Existing/new path | Symbols | Reason |
|---|---|---|---|
| Inspect | ... | ... | ... |
| Change | ... | ... | ... |
| Create | ... | ... | ... |

Verify every path and symbol against the current repository before coding. Do not invent a file map from the target tree.

## 6. Data and persistence

Define entities, relationships, constraints, indexes, RLS/tenant scope, event/outbox needs and migration requirements. State whether a migration is required. If yes, obtain approval before authoring it. Never edit an applied migration.

## 7. Domain logic and invariants

List state transitions, permissions, validation rules, failure behaviour and immutable-history requirements. Identify rules that belong in pure domain code.

## 8. Contracts and API

Define strict command/query/event schemas, server-derived authority context, endpoint behaviour, error classification, idempotency and transaction expectations.

## 9. Workspace interface

Define the user journey, read-only versus editable fields, loading/empty/error states, accessibility expectations and privacy presentation. Do not rely on UI hiding for security.

## 10. Edge cases and failure modes

List duplicate, concurrent, stale, missing, unauthorised, offline, replay and partial-failure cases that apply.

## 11. Tests to add and run

| Layer | Test | Expected result | Command |
|---|---|---|---|
| Domain | ... | ... | ... |
| Contract | ... | ... | ... |
| Repository/database | ... | ... | ... |
| API/security | ... | ... | ... |
| Workspace/accessibility | ... | ... | ... |
| BDD/end-to-end | ... | ... | ... |

Record the initial failing test and final result. Do not weaken or skip tests.

## 12. Verification gate

List exact commands and objective pass conditions. Include required typecheck, architecture, traceability, migration, security, accessibility and acceptance checks. State any required environment.

## 13. Security and privacy review

Confirm input validation, parameterised queries, transaction boundaries, error classification, structured logs without PII, type safety, resource limits, tenant isolation and server-side authorisation.

## 14. Completion evidence

Record files changed, tests added, exact commands and outputs, checks not run, known limitations, traceability updates and human acceptance status.

## 15. Stop conditions

List unresolved questions, approvals and conditions that require the agent to stop and ask.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
