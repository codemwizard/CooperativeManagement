# 04 — Master Traceability Matrix (CSV companion)

**Document ID:** SYMPHONY-TRACE-001  
**Version:** 2.0 REVISED DRAFT  
**Date:** 14 December 2026  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Canonical data file:** `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv`.

## 1. Purpose and authority

The CSV is the canonical row-level traceability source for this v2.0 revised draft. It records explicit BRD-to-PRS decomposition, PRS-to-SDD design contracts, acceptance references, QA card coverage, owning work packages and implementation/evidence status. It does not prove implementation or test execution.

## 2. Coverage

- BRD requirements: 30 (`BR-001`–`BR-030`).
- Explicit BRD-to-PRS decomposition: 29 BRs map to one or more PRS requirement IDs; `BR-028` is explicitly dispositioned as a business-model workstream with no software requirement in this baseline.
- PRS requirement IDs: 148 (114 FR, 10 DOM, 8 SEC-ACC and 16 NFR).
- Functional acceptance scenarios: 83 (`AT-001`–`AT-083`).
- NFR acceptance procedures: 16 (`NAT-001`–`NAT-016`).
- SDD design mapping: one row for every PRS requirement ID, with domain/persistence elements, commands/events and API/query contracts.

## 3. Mapping semantics

`EXPLICIT_DRAFT_SEMANTIC_DECOMPOSITION` means the BRD-to-PRS relationship is expressly recorded and semantically reviewed for this draft; it is not yet owner-approved. `EXPLICIT_NO_SOFTWARE_REQUIREMENT_BY_DESIGN` means the BR is intentionally retained as a business workstream without a software FR. `EXPLICIT_V2_0_DESIGN_MAPPING` means SDD §21 contains an explicit design contract.

BR summary rows do not have a single primary QA card: acceptance scenarios and QA card coverage are aggregated from their decomposed child requirements. This is deliberate; BRs are not executable test cases.

## 4. Work-package ownership

`FR-CMP-001–007` is explicitly assigned to WP-V5-06. `FR-EXT-001–004` is assigned to WP-V5-06 (buyer/supplier operational records), while `FR-EXT-005–010` is assigned to WP-V5-07 (institutional/provider exchange, affiliation and guarantee-support workflows). `DOM-010` is owned by WP-V5-00 as a cross-cutting invariant; implementation of the land-eligibility capability is owned by WP-V5-02.

## 5. Land eligibility rule

The creator-based, single-contiguous-core-site 5 ha rule is represented by BR-006, FR-PRJ-003, FR-PRJ-004, FR-GEO-002, DOM-010 and AT-059. Non-contiguous parcels and activity hubs are excluded; contiguous documented leased land may count; overlapping ground is counted once; the same qualifying site may support multiple projects with separately recorded authority.

## 6. Implementation and evidence status

All V5 implementation statuses remain `NOT_STARTED`; evidence references remain `NOT_YET_CREATED`. Design mappings are not proof of implementation. A future implementation review must attach exact commit/build, environment, executable test run, result, reviewer and evidence reference.


## v2.0 reconciliation changes (draft)

This revision reconciles the supplied v1.9 revised draft pack against the v1.8 audit findings and the validation pass recorded in the v2.0 notes. It preserves unresolved owner decisions and does not imply implementation or approval.

- Guarantee-support requirements `FR-EXT-005–010` are allocated to `WP-V5-07`; buyer/supplier operational requirements `FR-EXT-001–004` remain in `WP-V5-06`.
- `AT-059` is removed from onboarding BR/FR mappings and retained only for project/geography/land eligibility coverage. Matrix QA-card ownership is aligned to the PRS acceptance catalogue.
- SDD §21 acceptance references are reconciled with PRS §13 for `DOM-010`, `FR-GEO-002`, `FR-ONB-001`, `FR-PRJ-009` and `FR-PRJ-010`; the v2.0 pass adds the missing direct requirement IDs to the relevant PRS acceptance scenarios.
- SDD command/event and persistence inventories are completed for cited boundary and company-governance records; duplicate persistence entries are removed.
- SDD API route families are standardized, including `/projects/{id}/site-areas/*` and the missing onboarding, buyer, compliance, company-authority, governance, funding and responsible-party route families.
- Current approval tables refer to v2.0 as the baseline under review; historical v1.6/v1.5 lineage references are retained where they describe prior history.
- NFR numeric thresholds remain unapproved and release-gated; no numeric target is adopted.

**Status:** v2.0 revised drafts for owner/architecture/QA review. Not approved baseline; implementation status remains `NOT_STARTED`.


## v2.0 validation clarifications

- `Primary_QA_Card` and `QA_Card_Coverage` are populated from the primary owning card(s) of every linked AT/NAT. The six previously identified mismatches are corrected from the PRS test-owner catalogue.
- `Acceptance_IDs` uses semicolons consistently. `Approval_Status` uses the single controlled value `DRAFT_PENDING_REVIEW`; this is a draft state, not approval.
- Historical v1.6–v1.9 references in lineage statements remain historical and are not current authority references.


## 6. Audit-remediation revision

This revision regenerates the PRS §14.1 coverage index from the acceptance scenarios in PRS §13; replaces the SDD §21 generic DOM and identity mappings with requirement-specific persistence, command/event and API contracts; and carries the explicit onboarding, provider assignment, transcript review, evidence custody/integrity and legal-hold/disposition contracts into the canonical CSV. The BRD, PRS and SDD remain controlled drafts pending formal approval. All matrix rows remain `DRAFT_PENDING_REVIEW`; no approval or implementation evidence is implied.


## 7. Pre-handoff synchronization (14 December 2026)

The CSV was synchronized from the corrected SDD §21 before downstream generation. All 148 PRS requirement rows now match the SDD design location, owning component, persistence elements, commands/events, API/query contract and acceptance identifier set. The reconciliation includes the `candidate_decisions` persistence element for FR-GOV-007 and replaces the five stale route contracts in DOM-001, DOM-004, DOM-007, DOM-008 and FR-EVD-008. BRD summary API contracts were re-derived from their child PRS mappings. This is a requested pre-handoff correction to a draft baseline, not a formal owner approval.


## 7. Phase 2 audit remediation (14 December 2026)

- The six stale core/downstream matrix rows identified by AUD-F02 are synchronized: `DOM-001`, `DOM-004`, `DOM-007`, `DOM-008`, `FR-EVD-008` and `FR-GOV-007`; the five BR summary rows are synchronized as well.
- The canonical CSV is row-aligned to corrected SDD §21 for all 148 PRS requirements.
- SDD §21 includes `BR_IDs` derived from PRS §14.0; SDD §§4–14 carry inline `Implements:` tags derived from the same explicit mapping.
