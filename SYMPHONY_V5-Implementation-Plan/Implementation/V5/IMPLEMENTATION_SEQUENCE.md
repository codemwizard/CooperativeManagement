# Implementation/V5 — Implementation Sequence

**Document ID:** SYMPHONY-V5-SEQ-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream sequence draft; WP-specific development exits are recorded separately from formal baseline and release approvals.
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

WP-V5-00, WP-V5-01, WP-V5-02 and WP-V5-03 development exits are accepted. WP-V5-01 passed hosted CI on candidate `46376ef23cc9488a4656550e06284d56cfa1dbaa`; see [its implementation closeout](WP-V5-01-IMPLEMENTATION-CLOSEOUT.md). WP-V5-02 passed its hosted `V5-WP-START` check on candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be` (run `50526759902`) and final hosted acceptance on `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe` in runs `50577572455` (push) and `50577575502` (PR). Its seven primary Cucumber scenarios pass locally and hosted (42 steps, zero skipped); AT-059 covers nine geometry/eligibility cases, including non-aggregation of remote parcels and selection of a qualifying contiguous core when unrelated disconnected land is linked. Versioned policy v2 implements the sourced default 5 ha threshold recorded by closed PB-02. Project lifecycle supports planned cancellation and tested activation/pause/resume/completion/closure. Final hosted acceptance also passed restricted-role database integration, Phase 0, full legacy E2E, and Phase 1 behavior regression after provisioning PostGIS in each isolated Phase 1 database. Independent review and the owner exit decision are recorded in [the evidence bundle](../../../evidence/v5/wp-v5-02/). See the [local and hosted acceptance record](qa/WP-V5-02-LOCAL-SLICE-ACCEPTANCE.md). WP-V5-02 is closed for development exit; PB-01 and AT-078 specialist decisions still constrain live activation, and AT-061/AT-079 parent composites retain downstream WP-V5-03/WP-V5-06 slices. WP-V5-03 passed its hosted `V5-WP-START` check on `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9` (run `50670657634`) and final hosted acceptance on `cbaf2ce5294f8b6fe26f336fa892207a895cc7e3` (`CI-Results/WP-V5-03_CI/WP-V5-03-Closeout-PASS/`), with all 8 primary scenarios (41/41 steps, zero skipped), 15/15 Phase 1 regression manifests, and 35/35 Playwright E2E tests passing; independent review and owner exit decision (signed by Mwiza) are recorded in `evidence/v5/wp-v5-03/`, clearing WP-V5-04 in serial order. AT-013/AT-063/AT-066 remain routed to WP-V5-06/WP-V5-07. See the [AT carry-forward register](../AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md).

WP-V5-05 development exit is accepted on candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` after independent review and hosted CI run `52878360961`; see `evidence/v5/wp-v5-05/`. WP-V5-06 is next and is cleared to begin its own scope reconciliation and start-gate preparation. The start-gate preparation record is [WP-V5-06-START-GATE-PREPARATION.md](qa/WP-V5-06-START-GATE-PREPARATION.md). Its gate has not passed and implementation remains held until the required scope, executable expected-red behavior evidence and hosted pre-start checks pass.

## 2. Gate discipline

Apply the [V5 process and CI remediation plan](PROCESS_AND_CI_REMEDIATION_PLAN.md) to every gate, evidence set and independent review. The plan remains draft until adopted by the authorized owner.

A WP may start only when all predecessor exit evidence is accepted and the controlled baseline is unchanged. Work packages are serial; no parallel WP implementation is authorised. Legal, provider or commercial blockers gate only affected live activation; they do not block synthetic/configurable development.

## 3. Required phase evidence

Commit/build identity; migration replay; unit, integration and browser tests; scenario IDs and results; tenant-isolation negatives; logs and environment; reviewer; traceability update; open exceptions; exit decision.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_FORMAL_BASELINE_APPROVAL.
**Generation/review:** Generated or revised from the supplied v2.0 baseline. WP-V5-03 development exit is separately accepted in its evidence bundle; this sequence does not approve the broader BRD/PRS/SDD baseline or release.
