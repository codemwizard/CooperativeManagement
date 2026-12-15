# 04 — Master Traceability Matrix (CSV companion)

**Document ID:** SYMPHONY-TRACE-001  
**Version:** 1.8 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.8 → PRS v1.8 → SDD v1.8.  
**Canonical data file:** `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv`.

## 1. Purpose and authority

The CSV is the canonical row-level traceability source for this v1.8 draft. It records explicit BRD-to-PRS decomposition, PRS-to-SDD design contracts, acceptance references, QA card coverage, owning work packages and implementation/evidence status. It does not prove implementation or test execution.

## 2. Coverage

- BRD requirements: 30 (`BR-001`–`BR-030`).
- Explicit BRD-to-PRS decomposition: 29 BRs map to one or more PRS requirement IDs; `BR-028` is explicitly dispositioned as a business-model workstream with no software requirement in this baseline.
- PRS requirement IDs: 148 (114 FR, 10 DOM, 8 SEC-ACC and 16 NFR).
- Functional acceptance scenarios: 83 (`AT-001`–`AT-083`).
- NFR acceptance procedures: 16 (`NAT-001`–`NAT-016`).
- SDD design mapping: one row for every PRS requirement ID, with domain/persistence elements, commands/events and API/query contracts.

## 3. Mapping semantics

`EXPLICIT_DRAFT_SEMANTIC_DECOMPOSITION` means the BRD-to-PRS relationship is expressly recorded and semantically reviewed for this draft; it is not yet owner-approved. `EXPLICIT_NO_SOFTWARE_REQUIREMENT_BY_DESIGN` means the BR is intentionally retained as a business workstream without a software FR. `EXPLICIT_V1_8_DESIGN_MAPPING` means SDD §21 contains an explicit design contract.

BR summary rows do not have a single primary QA card: acceptance scenarios and QA card coverage are aggregated from their decomposed child requirements. This is deliberate; BRs are not executable test cases.

## 4. Work-package ownership

`FR-CMP-001–007` is explicitly assigned to WP-V5-06. `FR-EXT-001–004` is assigned to WP-V5-06 (buyer/supplier operational records), while `FR-EXT-005–010` is assigned to WP-V5-07 (institutional/provider exchange, affiliation and guarantee-support workflows). `DOM-010` is owned by WP-V5-00 as a cross-cutting invariant; implementation of the land-eligibility capability is owned by WP-V5-02.

## 5. Land eligibility rule

The creator-based, single-contiguous-core-site 5 ha rule is represented by BR-006, FR-PRJ-003, FR-PRJ-004, FR-GEO-002, DOM-010 and AT-059. Non-contiguous parcels and activity hubs are excluded; contiguous documented leased land may count; overlapping ground is counted once; the same qualifying site may support multiple projects with separately recorded authority.

## 6. Implementation and evidence status

All V5 implementation statuses remain `NOT_STARTED`; evidence references remain `NOT_YET_CREATED`. Design mappings are not proof of implementation. A future implementation review must attach exact commit/build, environment, executable test run, result, reviewer and evidence reference.
