# WP-V5-04 — Evidence and assurance

**Document ID:** SYMPHONY-WP-V5-04-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** NOT_STARTED (target V5 capability; verify before execution)
- **Serial order:** 5 of 9
- **Primary QA cards:** E01
- **Dependencies:** WP-V5-00; WP-V5-01
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Evidence identity/version, acquisition, provenance, custody, integrity, attestation, verification, correction, retention and export.

## 3. Primary requirement coverage

`FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`

## 4. Acceptance coverage

**Primary scenarios owned by WP-V5-04:** `AT-016`, `AT-017`, `AT-018`, `AT-020`, `AT-024`, `AT-036`, `AT-037`, `AT-038`, `AT-039`, `AT-040`.

**Supporting scenarios owned by other WPs:** `AT-014` and `AT-015` (WP-V5-01/B03); `AT-064` (WP-V5-07/X01); `AT-082` (WP-V5-08/R01). These remain supporting references and are not counted as WP-V5-04 primary acceptance.

Scenario behavior contracts and boundary-level test oracles are reconciled in [WP-V5-04 scope reconciliation](../qa/wp-v5-04-scope-reconciliation.md). The start-gate manifest is `tools/ci/gate-manifests/v5-wp-04.json`; its current `NOT_READY` status records preparation only.

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-EVD-001 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Identity and Acquisition | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014; AT-017 |
| FR-EVD-002 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Provenance and Derivation | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.Derive`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014; AT-017; AT-036; AT-064 |
| FR-EVD-003 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Versioning and Correction | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_challenges` | `Evidence.Correct`; `Evidence.Dispute`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-017; AT-018; AT-036; AT-037 |
| FR-EVD-004 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Assurance Classification | `evidence_items`; `evidence_versions`; `evidence_attestations`; `evidence_verifications` | `Evidence.Attest`; `Evidence.Verify` / corresponding events | `/evidence/*`; `/verifications/*` | AT-037 |
| FR-EVD-005 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Custody and Integrity | `evidence_items`; `evidence_versions`; `evidence_custody_events` | `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / `EvidenceCustodyRecorded`; `EvidenceIntegrityChecked` | `/evidence/*` | AT-016; AT-038 |
| FR-EVD-006 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Attestation, Verification and Challenge | `evidence_attestations`; `evidence_verifications`; `evidence_challenges`; verifier authority/independence records | `Evidence.Attest`; `Evidence.Verify`; `Evidence.Dispute` / corresponding events | `/evidence/*`; `/verifications/*` | AT-015; AT-016; AT-024 |
| FR-EVD-007 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Retention, Legal Hold and Disposition | `evidence_items`; `evidence_versions`; `evidence_legal_holds`; `evidence_disposition_records` | `Evidence.Hold`; `Evidence.ReleaseHold`; `Evidence.Dispose` / `EvidenceHoldPlaced`; `EvidenceHoldReleased`; `EvidenceDisposed` | `/evidence/*`; retention evaluator for hold/disposition subresources | AT-018; AT-039; AT-082 |
| FR-EVD-008 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Export and Portability | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_custody_events`; export manifests/digests | `Evidence.Export`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*`; `/evidence/exports/*` | AT-020; AT-040 |


## 6.1 Mandatory legal-hold and disposition contract

- Persist legal holds in `evidence_legal_holds` and authorised disposition decisions/actions in `evidence_disposition_records`.
- `Evidence.Hold` emits `EvidenceHoldPlaced`; `Evidence.ReleaseHold` emits `EvidenceHoldReleased`; `Evidence.Dispose` emits `EvidenceDisposed`.
- An active applicable hold blocks disposition. Hold placement/release and disposition require authority checks, recorded actor/time/reason/scope and exact evidence-version binding.
- Preserve evidence item identity separately from immutable content versions; acquisition, derivation and custody remain separate records.
- A challenge/dispute does not equal correction/replacement. Corrections create linked versions/events; no prior version or custody history is overwritten.
- Integrity digests evidence byte-level consistency only; do not claim tamper-proofness or factual truth from a digest.
- Export uses `/evidence/exports/*`; do not introduce a generic `/exports/*` route.

## 6. Entry criteria

- All predecessor WPs have accepted exit evidence.
- v2.0 core documents and this WP are approved for implementation; no conflicting core revision exists.
- Synthetic fixtures, test environment and migration sequence are versioned.
- Relevant PB/DEP gates are classified; live-only blockers do not prevent permitted synthetic development.

## 7. Exit criteria

- Every primary requirement has implemented domain/API/persistence behaviour and a passing acceptance scenario.
- Tenant, authority, idempotency, history and negative-path invariants are demonstrated at the relevant boundaries.
- Migrations replay cleanly from a clean database and preserve Phase 1 foundations.
- No scenario is skipped or mocked in a way that invalidates its acceptance claim.
- Evidence bundle is complete and independently reviewable.

## 8. Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration tests; all listed AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; exact commands; logs/reports; reviewer; accepted exceptions; traceability update.

## 9. Stop conditions

Stop if a requirement has no testable contract, if a cross-tenant source-data path appears, if authority is inferred from a role label, if append-only history is rewritten, if an unapproved numeric threshold is enforced, or if a live external dependency is represented as approved without evidence.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
