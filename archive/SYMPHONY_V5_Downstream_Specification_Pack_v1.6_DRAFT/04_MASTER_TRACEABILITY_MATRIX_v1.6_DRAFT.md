# 04 — Master Traceability Matrix (CSV companion)

**Document ID:** SYMPHONY-TRACE-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.6 → PRS v1.6 → SDD v1.6.  
**Canonical data file:** `04_MASTER_TRACEABILITY_MATRIX_v1.6_DRAFT.csv`.

## 1. Purpose and use

The CSV is the row-level traceability source for the current v1.6 draft baseline. It contains BRD business-requirement rows and every explicit PRS-to-SDD mapping row. It is not a test execution record and does not prove implementation.

## 2. Current coverage

- BRD business requirements: **30** (`BR-001`–`BR-030`); candidate PRS links are inherited from the v1.5 matrix and require semantic owner confirmation.
- Explicit PRS-to-SDD mappings: **147** (114 functional requirements, 9 domain invariants, 8 security/access requirements and 16 NFRs).
- Acceptance catalogue: **83** AT scenarios and **16** NAT procedures.
- V5 implementation status: **NOT_STARTED** in the supplied repository baseline.

## 3. Material traceability limitation — BRD to PRS

PRS v1.6 does not contain an explicit BR-ID-to-FR-ID mapping. The matrix therefore carries candidate links from the v1.5 matrix only after checking that every referenced PRS ID and acceptance ID exists in the v1.6 baseline. These links are labelled candidate and are not treated as approved semantic decomposition. BR-028 has no candidate PRS mapping and remains an explicit gap. Each BR-to-PRS link must be confirmed against the v1.6 wording before approval.

## 4. Work-package allocation limitation

SDD §22 explicitly allocates the principal requirement families to WP-V5-00 through WP-V5-08 but does not name an owner for FR-CMP-001–007. The matrix places those rows provisionally under WP-V5-06 only as a proposed allocation (`GAP_PROPOSED`); this is not an approved owner assignment and must be reconciled with SDD before implementation cards are treated as authoritative.

## 5. Evidence and status rules

All implementation statuses are `NOT_STARTED`; evidence references are `NOT_YET_CREATED`. `NOT_ASSESSED` is not used because the supplied codebase shows V5 has not started. A requirement may be specified and mapped while its implementation remains not started. A future implementation review must replace status only with evidence from the relevant commit/build, environment, executable test run, result, reviewer and acceptance decision.

## 6. Approval blockers

1. Confirm or correct the candidate BRD-to-PRS links inherited from v1.5; add explicit BR-ID references to PRS or otherwise record approved decomposition. BR-028 requires a new/explicit treatment.
2. Close the FR-CMP work-package owner gap in SDD §22.
3. Confirm every mapped requirement has the intended acceptance scenario and card owner.
4. Populate evidence fields only after implementation and executable QA.
