# 10 — Evidence Governance and Assurance Architecture

**Document ID:** SYMPHONY-EVD-ARCH-001  
**Version:** 2.0 DRAFT  
**Generated/revised:** 14 December 2026  
**Status:** DRAFT_PENDING_REVIEW; not a legal admissibility or certification opinion.  
**Authority:** BRD v2.0 → PRS v2.0 → corrected SDD v2.0.

## 1. Purpose and authority

This supplement explains the target evidence lifecycle and assurance architecture defined by SDD v2.0, particularly FR-EVD-001–008, SDD §§4.4, 4.8, 6.2–6.4, 8.6 and 11.1. The SDD remains authoritative. This document does not create retention periods, legal admissibility rules, cryptographic algorithms, provider commitments or implementation claims.

## 2. Core distinctions

The system must preserve these distinctions as separate records and states:

1. **Evidence item identity versus evidence content version.** An item is the continuing logical record; each content change, replacement or derived artefact is a separately identifiable version.
2. **Acquisition versus derivation versus custody.** Acquisition records how evidence entered the system; derivation records transformations and source/version links; custody records transfers and handling.
3. **Recorded evidence versus assured evidence.** Submission or capture does not mean verification. Self-attestation, cooperative internal verification and independent verification remain distinct.
4. **Challenge/dispute versus correction/replacement.** A challenge records a contested assertion; correction creates a new version or event and does not erase the original.
5. **Legal hold versus retention disposition.** Hold placement/release and a disposition decision are separate authority-controlled actions.
6. **Disposition decision versus technical retention/deletion action.** A decision authorises a controlled action; the action itself must be recorded and auditable.
7. **Integrity versus truth.** A digest can support byte-level integrity checking; it does not prove that the underlying assertion is true or legally sufficient.

## 3. Persistence contract

The SDD persistence inventory includes:

| Entity | Purpose / control |
|---|---|
| `evidence_items` | Stable evidence item identity and tenant ownership. |
| `evidence_versions` | Immutable content/version records; exact-version references are mandatory. |
| `evidence_acquisition_events` | Acquisition source, actor, time, purpose and context. |
| `evidence_derivations` | Source version, derived version, method/tool/version and derivation lineage. |
| `evidence_custody_events` | Append-only custody and transfer history. |
| `evidence_attestations` | Submitter or authorised actor attestations. |
| `evidence_verifications` | Verification method, verifier authority, scope, result and limitations. |
| `evidence_challenges` | Disputes/challenges and their resolution history. |
| `evidence_legal_holds` | Hold placement/release, authority, scope, reason and exact evidence/version coverage. |
| `evidence_disposition_records` | Authorised disposition decision and recorded disposition outcome/action. |

The legal-hold and disposition records are explicit target persistence elements. They are not implied by a generic retention evaluator.

## 4. Command and event contract

| Command | Corresponding event / result contract | Required control |
|---|---|---|
| `Evidence.Acquire` | Acquisition event | Record source, actor, purpose, time and initial version. |
| `Evidence.Derive` | Derivation event | Bind input and output versions, method and tool/version. |
| `Evidence.RecordCustody` | `EvidenceCustodyRecorded` | Append custody transfer/handling history. |
| `Evidence.CheckIntegrity` | `EvidenceIntegrityChecked` | Check the exact version and retain the result/digest context. |
| `Evidence.Attest` | Attestation event | Record attester identity and authority. |
| `Evidence.Verify` | Verification event | Record verifier mandate, scope, independence, method, result and limitations. |
| `Evidence.Correct` | Correction/version event | Preserve prior version; create linked corrected version. |
| `Evidence.Dispute` | Challenge event | Preserve challenge and resolution history. |
| `Evidence.Hold` | `EvidenceHoldPlaced` | Require authorised hold placement and exact evidence/version scope. |
| `Evidence.ReleaseHold` | `EvidenceHoldReleased` | Require authorised release; retain history. |
| `Evidence.Dispose` | `EvidenceDisposed` | Require approved disposition decision; deny while any applicable hold is active. |
| `Evidence.Export` | Export manifest/event | Export only authorised versions and provenance/custody metadata. |

A command is not treated as implemented merely because it appears in this design contract.

## 5. Lifecycle and authority

- Self-attestation is an assertion by the submitting party, not independent verification.
- Cooperative internal verification is labelled as internal and does not become independent verification.
- Independent verification requires a recorded external mandate, scope, method and applicable competence/independence controls.
- Verification must bind to an exact evidence version. A later correction does not rewrite a prior verification result.
- A challenge/dispute does not silently replace or delete the challenged evidence.
- An active legal hold blocks disposition of the held evidence/version. Hold placement and release require the relevant authority.
- Disposition requires a separate authorised decision and must preserve the decision, actor, time, scope, reason and resulting action record.
- No state or digest is described as “tamper-proof” unless a separately specified and tested control justifies that claim.

## 6. API and export contract

The declared SDD evidence API family is `/evidence/*`, including `/evidence/exports/*`; assurance also uses `/verifications/*`. Do not substitute a generic `/exports/*` route. Evidence export is purpose-, recipient- and scope-bound and carries the exact selected evidence versions, provenance, custody/integrity metadata, source coverage and limitations. Recipient access remains governed by the controlled exchange model; an export does not grant source-tenant access.

## 7. Acceptance coverage

Primary QA card: E01. Relevant acceptance references include AT-014–020, AT-024, AT-036–040, AT-082 and the NAT procedures identified in PRS §13. The authoritative requirement-to-scenario links remain in PRS and the synchronized master matrix. Feature files are test specifications, not execution evidence.

## 8. Open gates and non-claims

- Privacy/legal retention and data-subject handling remain subject to PB-03 and applicable legal review.
- No fixed retention duration is created by this supplement.
- External verification competence, independence and mandate requirements remain subject to the applicable legal/provider framework.
- Cryptographic algorithm, key custody and signing choices must follow the approved security design; none is invented here.
- The platform records and governs evidence/readiness; it does not certify legal compliance, guarantee evidentiary admissibility or replace competent independent verification.

## 9. Provenance

**Source baseline:** PRS v2.0 FR-EVD-001–008; corrected SDD §§4.4, 4.8, 6.2–6.4, 8.6, 11.1 and §21; reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Reconstructed from the corrected SDD design contracts; static review only, no runtime implementation evidence or legal approval.
