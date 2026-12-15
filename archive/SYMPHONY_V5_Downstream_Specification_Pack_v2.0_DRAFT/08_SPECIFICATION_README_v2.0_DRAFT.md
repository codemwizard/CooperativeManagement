# 08 — Specification Pack README

**Document ID:** SYMPHONY-PACK-README-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

This pack contains the downstream registers, architecture supplements, validation reports and V5 implementation handoff artefacts derived from the v2.0 core specifications. The core BRD, PRS, SDD and Master Traceability Matrix are included as verbatim copies from `v2.0_BRDs/` to make this pack self-contained.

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

`NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED`, `LIVE_ENABLED`, `DRAFT_PENDING_REVIEW`, `NOT_YET_APPROVED`, `NOT_APPLICABLE`. Do not collapse design status, implementation status, test result and release enablement into one field.
