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
- **Implementation status:** DEVELOPMENT EXIT ACCEPTED WITH APPROVED EXCEPTION. Candidate `41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae` (tree `3a17082d1fa745f13a96a215bdd68cd3c2431a28`) has nine passing primary scenarios (55/55 steps) in hosted run `51294068653`, whose merge commit has the same tree. AT-016 remains unimplemented and unexecuted under the owner-approved CF-EG-09 exception; its separate-provider-tenant exchange is assigned to WP-V5-07, and WP-V5-04 retains primary acceptance ownership.
- **Current lifecycle overlay:** `ACCEPTED (R001)` on frozen candidate `ac2b9ae4588277e1c58986e49d5aefac72b7538b`, under the owner authorization in `docs/agent-bootstrap/v5-reconciliation/OWNER-DISPOSITION-REQUEST.md`. The original accepted exit remains preserved. R001 scope is AT-086/087 and CF-EG-01–06; see `evidence/v5/wp-v5-04/re-entry/r001/` and `tools/ci/re-entry-manifests/wp-v5-04-r001.json`. The test-only expected-red and R001 start gate passed. All 11 executable WP-V5-04 Cucumber scenarios pass against isolated PostgreSQL and SeaweedFS; the full database gate includes R001 tenant policy and purge inventory checks. AT-016 remains the separate CF-EG-09 exception. Independent review and owner exit are recorded.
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

**Supporting scenarios owned by other WPs:** `AT-014` and `AT-015` (WP-V5-01/B03); `AT-063`, `AT-064` and `AT-066` (WP-V5-07/X01); `AT-082` (WP-V5-08/R01). These remain supporting references and are not counted as WP-V5-04 primary acceptance.

Scenario behavior contracts and boundary-level test oracles are reconciled in [WP-V5-04 scope reconciliation](../qa/wp-v5-04-scope-reconciliation.md). The start-gate manifest is `tools/ci/gate-manifests/v5-wp-04.json`; `EXPECTED_RED_ACCEPTED` records the historical pre-implementation start gate, and `implementation_status=IN_PROGRESS` describes the remaining unimplemented AT-016 behavior, not the WP exit disposition. Development exit is accepted with that approved exception as recorded in the [WP-V5-04 closeout status](../WP-V5-04-IMPLEMENTATION-CLOSEOUT.md) and [signed exit decision](../../../../evidence/v5/wp-v5-04/candidate/exit-decision.md).

**Mandatory carry-forward input:** Before finalizing this WP's scope reconciliation or changing product behavior, disposition CF-EG-01 through CF-EG-06 in the [Evidence Governance and Institutional Confidence Carry-Forward Assessment](../../AT_Review_and_Carry-Forwards/SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md) and record the outcome in the [AT carry-forward register](../../AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md). Map accepted elaborations to exact existing requirement IDs and AT/NAT scenarios. Keep the assessment's proposed status until the required owner, architecture and QA reviews are recorded; do not infer new canonical IDs or policy approval from this WP reference.

**Cross-WP carry-forward:** CF-EG-09 in the same assessment routes the versioned assurance-policy and verifier-history work to WP-V5-04. WP-V5-07 is assigned implementation of AT-016's separate-provider-tenant VVB exchange, supported by AT-063/AT-066; WP-V5-04 retains AT-016's primary acceptance ownership for the exact-version assurance result. Do not absorb provider-tenant workflow ownership into WP-V5-04; retain the carry-forward row until WP-V5-07 executes and accepts its assigned exchange work.

**Owner-approved closeout exception:** AT-016 remains a WP-V5-04 primary scenario and is not represented as passed. Per Product Owner direction, its separate-provider-tenant exchange implementation and passing acceptance evidence are deferred to WP-V5-07 under CF-EG-09. The independent review accepted this exception for development exit; see `evidence/v5/wp-v5-04/review/review-record.md` and `evidence/v5/wp-v5-04/candidate/exit-decision.md`. WP-V5-07 must deliver the exchange and AT-063/AT-066 evidence, after which AT-016 is reopened for integrated acceptance.

AT-014 and AT-015 are supporting scenarios owned by WP-V5-01/B03; they are not WP-V5-04 primary acceptance and must not be reassigned to satisfy a carry-forward. Map accepted WP-V5-04 elaborations to the ten primary scenarios listed above where their assertions prove the behavior. If coverage is insufficient, route new scenario detail or a new canonical AT through QA governance.

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-EVD-001 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Identity and Acquisition | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014; AT-017 |
| FR-EVD-002 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Provenance and Derivation | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.Derive`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014; AT-017; AT-036; AT-064 |
| FR-EVD-003 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Versioning and Correction | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_challenges` | `Evidence.Correct`; `Evidence.Dispute`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-017; AT-018; AT-036; AT-037 |
| FR-EVD-004 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Assurance Classification | `evidence_items`; `evidence_versions`; `evidence_attestations`; `evidence_verifications` | `Evidence.Attest`; `Evidence.Verify` / corresponding events | `/evidence/*`; `/verifications/*` | AT-037 |
| FR-EVD-005 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Custody and Integrity | `evidence_items`; `evidence_versions`; `evidence_custody_events`; `evidence_attestations` | `Evidence.RecordCustody`; `Evidence.CheckIntegrity`; `Evidence.Attest` / corresponding events | `/evidence/*` | AT-037; AT-038 |
| FR-EVD-006 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Attestation, Verification and Challenge | `evidence_attestations`; `evidence_verifications`; `evidence_challenges`; verifier authority/independence records; `project_assurance_profiles`; `project_verifier_engagements`; `assurance_policy_evaluations` | `Evidence.Attest`; `Evidence.Verify`; `Evidence.Dispute`; `AssuranceProfile.Record`; `VerifierEngagement.Evaluate/Record` / corresponding events | `/evidence/*`; `/verifications/*`; `/projects/{projectId}/assurance-profiles/*`; `/projects/{projectId}/verifier-engagements` | AT-015; AT-024; AT-016 (WP-V5-07 dependent flow) |
| FR-EVD-007 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Retention, Legal Hold and Disposition | `evidence_items`; `evidence_versions`; `evidence_legal_holds`; `evidence_disposition_records` | `Evidence.Hold`; `Evidence.ReleaseHold`; `Evidence.Dispose` / `EvidenceHoldPlaced`; `EvidenceHoldReleased`; `EvidenceDisposed` | `/evidence/*`; retention evaluator for hold/disposition subresources | AT-018; AT-039; AT-082 |
| FR-EVD-008 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Export and Portability | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_custody_events`; export manifests/digests | `Evidence.Export`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*`; `/evidence/exports/*` | AT-020; AT-040 |

**AT-018 implementation status:** `evidence_discrepancies` links member and verifier-observation versions without replacing either; append-only events preserve investigation and resolution. Cooperative capacity and institution in-house independent workflow are distinct. The existing `vvb_external` path is only a same-source-tenant mandate representation; it does not implement a separate VVB tenant, projection-backed task, or provider-submission return path. It must not be described as a production external VVB seat. Route that exchange boundary through WP-V5-07 AT-063/AT-066.

**Verifier governance elaboration:** Migration `0085_wp_v5_04_configurable_assurance_policy.sql` adds append-only, effective-dated project assurance profiles, validation/verification engagement history, and policy evaluations. `POST/GET /projects/{projectId}/assurance-profiles/*` records and reads the effective version; `POST/GET /projects/{projectId}/verifier-engagements` records/retrieves history and evaluates reuse. Profiles retain jurisdiction and activity-classification basis references. With no effective profile, the default is `record_only`. A configured profile can select `record_only`, `warn` or `block`; the resolver overrides a weaker selection when Zambia SI No. 5 of 2026 regulation 26 applies to a Zambia carbon-credit-generation activity. Track activity and verifier body, team/person roles, registration/accreditation, technical scope, competence, conflicts, independent reviewer and review separation. Do not apply reuse restrictions globally. Additional green-bond or program restrictions are configured only when the applicable framework requires them. ISO 14065 impartiality risk management is not a universal same-VVB ban. This supports future ISO 14065 alignment and does not claim conformity. VVB references are opaque in source-side records; the provider-tenant task workspace and returned submission remain WP-V5-07 work and are not implemented by these source-side endpoints.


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
- CF-EG-01 through CF-EG-06 have explicit dispositions and reviewer/rationale entries in the carry-forward register; accepted tasks have exact requirement and acceptance-contract mappings, and deferred/rejected tasks retain their owner and rationale.

## 7. Exit criteria

- Every primary requirement has implemented domain/API/persistence behaviour and a passing acceptance scenario, or is covered by an explicit owner-approved closeout exception accepted by independent review. AT-016 is the sole exception for this candidate; it remains unimplemented and must be completed and accepted through the WP-V5-07 exchange handoff.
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
