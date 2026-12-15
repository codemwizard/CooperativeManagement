# V5 implementation sequence

## 1. How to use this sequence

This sequence refines the V5 SDD implementation increments A–I. It is a dependency sequence, not a final allocation to delivery Phases 2–9. The SDD requires a full phase audit before phase allocation is fixed. Pilot-critical capabilities must not be deferred because an older plan placed them in a later extension phase.

Every user-facing capability is delivered as a vertical slice:

**data and persistence → domain rules → contracts and API → workspace journey → automated tests and acceptance evidence.**

An increment may contain several small work packages. Each work package must have a bounded file map, explicit requirements, tests, dependencies and a completion gate.

## 2. Dependency order

| Increment | Capability group | Required outputs | Completion gate |
|---|---|---|---|
| A | Repository baseline and agent tooling | Confirm source tree, current code/schema, migration state, toolchain, test commands, lint gap and traceability approach. | Baseline and gaps reviewed. No duplicate domain concept is introduced. |
| B | Membership and enterprise profile | Person matching, cooperative membership lifecycle, provisional member-linked sole-proprietor profile, consent and privacy. | Enrolment creates identity, membership and profile, but no project, site, activity area or assignment. |
| C | Site, project and assignment | Site/tenure records, project creation, activity areas, project assignments and project-scoped access. | Project has exactly one site and one context-derived owner. No implicit member assignment. Privacy tests pass. |
| D | Core operations | Production plans and activity, procurement, input issue, inventory, assets and irrigation. | Operational source records are project-attributed, traceable and transaction-safe. |
| E | Harvest and buyer workflow | Harvest lots, quality, drying/processing, packaging, delivery, buyer acceptance and payment evidence. | Lot traceability and buyer terms are represented accurately. |
| F | Financial recording | Cashbook, sales, purchases, expenses, receivables/payables, statement imports and reconciliation. | Corrections are append-only or reversal-based. Source evidence remains traceable. Symphony does not move money. |
| G | Governance and audio | Audio intake, original recording retention, transcript/translation versions, human review, minutes, resolutions and policy extraction. | Original source is preserved. Only authorised approval creates an adopted decision/policy record. |
| H | Partner, TA and reporting | TA cases, supplier/buyer workflows, sponsor/institutional projections, controlled exports and reporting lineage. | Purpose-bound permissions, export audit and projection lineage pass. |
| I | Hardening and offline | Offline queue/sync, tenant isolation, privacy, performance, backup/restore, deployment and operational runbooks. | Required release and operational gates pass. |

## 3. Increment A — baseline before feature work

1. Confirm the exact repository commit and working-tree status in the actual development checkout.
2. Confirm Node, npm and PostgreSQL pins with `npm run verify:toolchain`.
3. Confirm the current migration files, migration registry and applied state in an authorised disposable database. The archive has two `0022` filenames and does not prove the applied state.
4. Map existing domain symbols, contracts, repositories, API routes, workspace routes and tests to the V5 requirements.
5. Classify each capability as existing-and-reusable, existing-but-incomplete, missing, or blocked. Cite tests; do not infer implementation from file presence.
6. Establish traceability from PRS requirement to domain behaviour, persistence, API, workspace and tests.
7. Propose ESLint and TypeScript-aware enforcement. Ask for dependency approval before installing anything. Add the lint gate to CI only after approval.
8. Confirm safe test database configuration and test commands.

## 4. Increment B — membership and profile slices

Recommended order:

1. WP-B01 — person identity matching and cooperative membership lifecycle.
2. WP-B02 — member-linked provisional/default sole-proprietor profile creation or linking, including linking an existing registered sole-proprietor enterprise without duplication.

Mandatory invariant: membership enrolment creates no project, site, activity area or project assignment.

## 5. Increment C — site, project and assignment slices

Recommended work packages:

1. WP-C01 — site record, site-use/tenure evidence and site authority.
2. WP-C02 — project creation from trusted workspace context, with exactly one site.
3. WP-C03 — explicit member assignment and assignment history.
4. WP-C04 — project-scoped query permissions and independent-project privacy.
5. WP-C05 — activity areas/plots within a site-anchored project, where required by the PRS.

Project ownership rules:

- Cooperative workspace: project owner is the active cooperative. No owner selector.
- Farmer enterprise workspace: project owner is the active enterprise. No owner selector.
- Reject cross-organisation owner substitution.
- A project references exactly one site. Site use authority is distinct from site ownership.
- A project may start with zero assignments. Never auto-select all members.

## 6. Remaining increments

Use the V5 SDD sections 9–15 and the PRS functional requirements/workflows to define each D–I work package. Do not invent detailed business rules where the PRS marks a decision open. Keep unconfirmed partner terms, legal applicability and external integrations configurable or disabled as the PRS requires.

## 7. Phase allocation gate

Before assigning these increments to Phases 2–9:

- Map every P0/P1 PRS requirement and pilot acceptance outcome to an increment and work package.
- Identify dependencies and parallel work safely.
- Identify pilot-critical requirements that an older phase plan placed later.
- Record any proposed deferral with owner approval and a clear release/capability gate.
- Confirm that the resulting sequence delivers an end-to-end pilot workflow, not isolated technical components.

## 8. Work-package gate

A work package is ready for human acceptance only when its tests pass, its traceability is current, its file map is accurate, no unapproved boundary change remains, and the agent reports exact evidence. Human acceptance is separate from agent completion.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
