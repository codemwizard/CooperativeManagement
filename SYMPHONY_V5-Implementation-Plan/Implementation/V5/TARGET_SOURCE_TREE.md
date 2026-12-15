# Implementation/V5 — Target Source Tree

**Document ID:** SYMPHONY-V5-TREE-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Design principles

Extend the current modular monorepo without treating the existing directory layout as a mandatory implementation detail. The SDD domain boundaries and contracts govern. No code path may grant client/UI authority over tenant, owner, scope, policy activation or disclosure.

## 2. Existing repository roots observed

- `apps/api/src/`
- `apps/workspace/src/`
- `packages/contracts/src/`
- `packages/db/src/`
- `packages/domain/src/`
- `packages/testkit/src/`
- `migrations/`
- `features/`
- `evidence/`

## 3. Target logical modules

| Logical module | Target responsibilities |
|---|---|
| Identity/legal form | Person, enterprise profiles, relationships, memberships, company governance |
| Geography/eligibility | Sites, areas, land-use authorities, project-site/area bridges, land eligibility policies/assessments, boundary history |
| Project/participation | Projects, lifecycle, assignments, contribution scopes, activities, locations, participants, shared allocations |
| Evidence/assurance | Evidence versions, acquisition, derivation, custody, integrity, attestations, verifications, challenges and export |
| Governance/policy | Meeting records, audio jobs, human-reviewed transcripts, decisions, governance profiles, policy versions and activation |
| Compliance/operations/finance | Requirement catalogue, obligations, findings, actions, procurement, inventory, assets, production, cashbook, planning and commercial records |
| Exchange | Disclosure authorisations, projection profiles/runs, packages, recipient imports, provider submissions and aggregation |
| Cross-cutting | Tenant context, policy enforcement, audit/outbox, offline sync, privacy, observability and NFR controls |

## 4. Persistence constraints

All tenant-owned rows carry `tenant_id`; use composite tenant-scoped unique keys and foreign keys. Project/site/area associations are M:N. Activity context enforces XOR between `project_id` and `shared_allocation_id`. Evidence and boundary history are append-only/versioned. Recipient packages are recipient-owned copies with no foreign source-row FK. No runtime DDL.

## 5. API route families

The authoritative route families are in SDD §11.1 and §11.2. Do not invent aliases in downstream cards. Use `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/provider/assignments/*`; `/provider/tasks/*`; `/provider/submissions/*`; `/recipient/indicator-packages/*`, `/recipient/*` and `/provider/*` for controlled exchange; tenant-local APIs remain within source tenant context.




## 6. Proposed source/module paths and ownership

Every path below is a proposed target, not an assertion that the path or module exists in the supplied repository. A target path has one primary WP owner and a design reference. Existing Phase 1 roots listed in §2 are observed; all paths below are planned V5 additions or extensions.

| Proposed target path | Primary WP | Design reference / responsibility |
|---|---|---|
| `packages/domain/src/tenant/` | WP-V5-00 | SDD §§3, 7–8; tenant identity and isolation invariants. |
| `packages/domain/src/authorization/` | WP-V5-00 | SDD §8; server-side policy and authority evaluation. |
| `packages/contracts/src/commands/` | WP-V5-00 | SDD §6; shared command/event contracts and idempotency. |
| `packages/db/src/schema/tenant/` | WP-V5-00 | SDD §§4.8, 7; tenant-scoped persistence conventions. |
| `packages/domain/src/identity/` | WP-V5-01 | SDD §§4.1, 7.3, 11.1; person identities and enterprise profiles. |
| `packages/domain/src/membership/` | WP-V5-01 | SDD §§4.1, 7.3, 11.1; membership and member profiles. |
| `packages/domain/src/onboarding/` | WP-V5-01 | SDD §§4.1, 6, 11.1; case/person requirements, KYC loops, bank-account verification and scoped bureau consent. |
| `packages/domain/src/company-governance/` | WP-V5-01 | SDD §§4.1, 9, 11.1; company office holders, board resolutions and signing mandates. |
| `packages/domain/src/geography/` | WP-V5-02 | SDD §§4.2, 4.6, 7.2, 11.1; sites, areas, boundary history and land-use authority. |
| `packages/domain/src/projects/` | WP-V5-02 | SDD §§4.2, 7.2, 11.1; project lifecycle and project/site/area bridges. |
| `packages/domain/src/land-eligibility/` | WP-V5-02 | SDD §§4.6, 7.4, 11.1; threshold policy versions and creator-based contiguous-core assessment. |
| `packages/domain/src/participation/` | WP-V5-03 | SDD §§4.3, 8.2, 11.1; assignments and contribution-scope versions. |
| `packages/domain/src/activities/` | WP-V5-03 | SDD §§4.2–4.3, 9.1–9.2, 11.1; activity locations, participants and member contributions. |
| `packages/domain/src/shared-allocations/` | WP-V5-03 | SDD §§4.3, 9, 11.1; shared allocation roots/lines and reconciliation. |
| `packages/domain/src/evidence/` | WP-V5-04 | SDD §§4.4, 4.8, 6.2–6.4, 8.6, 11.1; evidence versions, provenance, custody, holds and disposition. |
| `packages/domain/src/governance/` | WP-V5-05 | SDD §§4.5, 6, 9.9, 11.1; meeting, transcript review and candidate decision lifecycle. |
| `packages/domain/src/audio-processing/` | WP-V5-05 | SDD §§6, 9.9, 11.1; server-side audio jobs and versioned outputs. |
| `packages/domain/src/compliance/` | WP-V5-06 | SDD §§4.8, 9.6, 11.1; catalogue, applicability, obligations, findings and actions. |
| `packages/domain/src/operations/` | WP-V5-06 | SDD §§4.8, 9, 11.1; procurement, inventory, assets and production. |
| `packages/domain/src/finance-planning/` | WP-V5-06 | SDD §§4.8, 9.3–9.8, 11.1; cashbook, reconciliation, budgets, business plans and financing assumptions. |
| `packages/domain/src/exchange/` | WP-V5-07 | SDD §§3, 4.7–4.8, 8.3–8.5, 11.2; disclosure, projection, package and provider assignment/submission. |
| `packages/domain/src/recipient-imports/` | WP-V5-07 | SDD §§3, 8.4–8.5, 11.2; recipient-owned package imports and indicator aggregation. |
| `packages/domain/src/nfr-controls/` | WP-V5-08 | SDD §§12–15, 17; offline, reliability, performance, recovery, observability and NFR controls. |
| `apps/api/src/routes/v5/` | WP-V5-00 through WP-V5-08 | SDD §11; API adapters only, each route family owned by its domain WP and guarded by tenant/purpose/action policy. |
| `apps/workspace/src/features/v5/` | WP-V5-01 through WP-V5-08 | SDD §§10–11; workspace UI surfaces for approved domain workflows. |
| `packages/db/src/migrations/v5/` | WP-V5-00 through WP-V5-08 | SDD §4.8 and relevant WP migration contracts; migrations must be reviewed and replay-tested before application. |
| `packages/testkit/src/v5/` | WP-V5-00 through WP-V5-08 | PRS §13–14 and SDD §15; deterministic fixtures, tenant-isolation helpers and acceptance support. |
| `features/v5/` | WP-V5-00 through WP-V5-08 | PRS §13–14; executable Gherkin once step definitions/fixtures are implemented. |

Do not create these paths merely because they appear here. Each path must be assigned to the corresponding WP implementation plan, reviewed against the current repository, and created only after the applicable entry gate.

## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
