# Implementation/V5 — Target Source Tree

**Document ID:** SYMPHONY-V5-TREE-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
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

The authoritative route families are in SDD §11.1 and §11.2. Do not invent aliases in downstream cards. Use `/exchange/*`, `/recipient/*` and `/provider/*` for controlled exchange; tenant-local APIs remain within source tenant context.
