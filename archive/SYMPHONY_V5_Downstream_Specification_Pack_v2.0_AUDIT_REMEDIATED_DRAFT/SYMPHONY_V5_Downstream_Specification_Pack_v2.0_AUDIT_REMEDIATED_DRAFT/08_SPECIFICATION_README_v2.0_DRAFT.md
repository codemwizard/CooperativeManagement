# 08 — Specification Pack README

**Document ID:** SYMPHONY-PACK-README-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

This pack contains the downstream registers, architecture supplements, validation reports and V5 implementation handoff artefacts derived from the v2.0 core specifications. The BRD, PRS and corrected SDD are included from the supplied v2.0 core pack. The traceability CSV is synchronized from corrected SDD §21 as a requested pre-handoff correction; its Markdown companion and reconciliation notes record that synchronization. Per-file working fingerprints are recorded in Doc 09 for revision integrity only; no canonical approved-pack SHA-256 is assigned while the pack is evolving.

## 2. Authority chain

**BRD v2.0 → PRS v2.0 → SDD v2.0 → downstream registers/supplements → Implementation/V5 cards and QA features.** The BRD controls business outcomes; the PRS controls product behaviour; the SDD controls technical design. Downstream documents cannot override any of them.

## 3. Recommended reading order

1. `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md`
2. `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md`
3. `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md`
4. `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.md` and `.csv`
5. `05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md`
6. `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md` and `.csv`
7. `07_V5_WORK_PACKAGE_AND_ACCEPTANCE_COVERAGE_PLAN_v2.0_DRAFT.md`
8. `18_ARCHITECTURE_DECISIONS_AND_OUTSTANDING_ISSUES_v2.0_DRAFT.md`
9. Architecture supplements `10`–`14`
10. Validation reports `15`–`17` and change records `00`, `09`, `19`
11. `Implementation/V5/README.md`, sequence, baseline, source tree, trace matrix, template, WPs and QA features.

## 4. Open-gate summary

- Product-owner, architecture, engineering, security/privacy and QA approval of the v2.0 core baseline remains pending.
- PB-01 and PB-03–PB-11 remain open as specified upstream; PB-02 is closed.
- PB-10 numeric NFR targets remain `NOT_YET_APPROVED`.
- PB-04 audio provider/residency/retention/cost/accuracy and code-switching remain gated.
- V5 target project/geography/activity/exchange schema and workflows are specified but are not present in the supplied Phase 1 repository baseline.
- No legal sufficiency, external partner commitment, production readiness, test passage or approval is claimed by pack generation.

## 5. Status vocabulary

Document/approval states are `DRAFT_PENDING_REVIEW`, `APPROVED`, `BLOCKED`, `DEFERRED`, `NOT_APPLICABLE` and `NOT_YET_APPROVED`. Implementation/test lifecycle states are `NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED` and `LIVE_ENABLED`. Keep the vocabularies in their respective columns; do not convert `NOT_STARTED` into `BLOCKED` or `DRAFT_PENDING_REVIEW`, and do not infer implementation/test state from document approval state. Do not collapse design status, implementation status, test result and release enablement into one field.


## 6. Formal approval and freeze sequence

The pack remains `DRAFT_PENDING_REVIEW`. Formal approval is intentionally not requested until the complete pack is assembled and stable enough for implementation review. The review sequence is:

1. Product Owner: BRD outcomes, scope, priorities, decisions and acceptance intent.
2. Architecture and Engineering: SDD design, data model, interfaces, dependencies, migration posture and feasibility.
3. Legal/Policy: legal forms, statutory and land-use assumptions, data-sharing terms, guarantee boundaries and external policy gates.
4. Security/Privacy: tenant isolation, access, disclosure, residency, retention, custody and privacy controls.
5. QA/Test: AT/NAT coverage, testability, evidence, NFR methods and release criteria.
6. Consolidate comments, resolve material findings, reissue the complete candidate and collect explicit Approve / Conditional approval / Reject decisions.
7. Record each approver's name, role, date, exact document/version/scope, decision, conditions and evidence reference in the approval sections/register.
8. After required approvals and conditions are satisfied, freeze the approved document set and source reference; then generate the canonical approved-pack SHA-256 and final manifest.
9. Issue a separate Phase 2 implementation authorisation. Document generation or static validation alone is not authorisation.

AUD-006 remains OPEN until the sign-off records exist. AUD-001 remains OPEN but NON-BLOCKING during drafting; interim file hashes are revision fingerprints, not the final approved-pack checksum. AUD-010 remains a pilot/production release gate for unapproved quantitative thresholds and external dependencies.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
