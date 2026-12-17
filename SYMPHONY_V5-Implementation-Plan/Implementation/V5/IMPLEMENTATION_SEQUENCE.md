# Implementation/V5 — Implementation Sequence

**Document ID:** SYMPHONY-V5-SEQ-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Mandatory serial order

| Order | WP | Primary QA cards | Depends on | Exit focus / primary scope |
| --- | --- | --- | --- | --- |
| 1 | WP-V5-00 | A01 | None | Domain boundaries, tenant invariants, command/event contracts, schema conventions, audit and trace gate. |
| 2 | WP-V5-01 | B01; B02; B03 | WP-V5-00 | Person identity, member operating profile, membership, legal-form onboarding and authority relationships. |
| 3 | WP-V5-02 | C01; C02; C05 | WP-V5-00; WP-V5-01 | Sites/areas, land-use authority, project geography/lifecycle, overlap review and DOM-010 eligibility implementation. |
| 4 | WP-V5-03 | C03; C06 | WP-V5-01; WP-V5-02 | Assignments, versioned contribution scope, activity attribution and shared allocation. |
| 5 | WP-V5-04 | E01 | WP-V5-00; WP-V5-01 | Evidence identity/version, acquisition, provenance, custody, integrity, assurance, correction, retention and export. |
| 6 | WP-V5-05 | G01 | WP-V5-01; WP-V5-04 | Legal-form governance, meeting/audio workflow, decisions and policy activation. |
| 7 | WP-V5-06 | O01; F01; P01 | WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05 | Compliance catalogue, operations, finance, planning and buyer/supplier operational workflows. |
| 8 | WP-V5-07 | X01; F01 (AT-022 support) | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 | Controlled exchange, recipient packages, institutional/provider workflows, affiliation and guarantee-support records. |
| 9 | WP-V5-08 | R01 | WP-V5-00 through WP-V5-07 | Cross-cutting security/privacy, offline, reliability, availability, performance, scale, recovery, UX, observability and release gates. |

## 1.1 Current execution position

WP-V5-00 and WP-V5-01 development exits are accepted. WP-V5-01 passed hosted CI on candidate `46376ef23cc9488a4656550e06284d56cfa1dbaa`; see [its implementation closeout](WP-V5-01-IMPLEMENTATION-CLOSEOUT.md). WP-V5-02 is the next package in the required serial order. Its expected-red evidence and hosted `V5-WP-START` check must pass before its first product behavior change.

## 2. Gate discipline

Apply the [V5 process and CI remediation plan](PROCESS_AND_CI_REMEDIATION_PLAN.md) to every gate, evidence set and independent review. The plan remains draft until adopted by the authorized owner.

A WP may start only when all predecessor exit evidence is accepted and the controlled baseline is unchanged. Work packages are serial; no parallel WP implementation is authorised. Legal, provider or commercial blockers gate only affected live activation; they do not block synthetic/configurable development.

## 3. Required phase evidence

Commit/build identity; migration replay; unit, integration and browser tests; scenario IDs and results; tenant-isolation negatives; logs and environment; reviewer; traceability update; open exceptions; exit decision.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
