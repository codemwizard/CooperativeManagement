# 10 — Evidence Governance and Assurance Architecture

**Document ID:** SYMPHONY-EVD-ARCH-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose and authority

Defines the target evidence lifecycle and assurance architecture from SDD v2.0. Evidence is not a single verified/unverified flag. Assertion origin, lifecycle, assurance authority and challenge state are separate dimensions.

## 2. Evidence lifecycle and semantic separation

## 4.4 Evidence and assurance model

Evidence has stable identity and immutable content versions. The model separates:

- assertion origin: member-submitted, cooperative staff-entered, external-provider-submitted, device-captured or system-derived;
- lifecycle: captured, uploaded, pending_review, accepted, rejected, superseded or expired;
- assurance: self_attested, document_supported, platform_validated, cooperative_internal_verified or independently_verified;
- challenge: not_disputed, disputed or resolved.

A cooperative field-office verification is an internal cooperative assurance event. It is never represented as independent verification. An external verification is independent only when the verifier's mandate, independence/conflict declaration, scope, criteria, method, evidence, result and limitations are recorded.

Evidence entities, acquisition/derivation activities and responsible agents map to W3C PROV-DM/PROV-O concepts. Verifiable claims/proofs may use W3C Verifiable Credentials Data Model 2.0 and Data Integrity 1.0. Digital evidence handling aligns with ISO/IEC 27037:2012 and ISO/IEC 27042:2015; audit practices with ISO 19011:2026; GHG-specific claims with ISO 14064-1:2018, 14064-2:2019 and 14064-3:2019 where applicable. These are design alignments, not certification claims.

| Reference | Technical mapping |
|---|---|
| W3C PROV-DM / PROV-O | `evidence_acquisition_events`, `evidence_derivations`, agent attribution and provenance bundles. |
| W3C VC Data Model 2.0 / Data Integrity 1.0 | `evidence_attestations` and selected credential objects with issuer/holder/verifier roles and approved cryptographic proof suites. |
| ISO/IEC 27037:2012 | Evidence acquisition and custody procedures, collector authority, original preservation and transfer records. |
| ISO/IEC 27042:2015 | Analysis activity, tool/version, method, reproducibility, result and limitation records. |
| ISO 19011:2026 | Audit engagement, programme, scope, auditor competence and review controls. |
| ISO 14064-1:2018 / 14064-2:2019 / 14064-3:2019 | GHG inventory, project monitoring/reporting and GHG statement verification/validation only where those domains are in scope. |
| ISO 14064-5:2026 | Remote verification/validation methods and evidence-gathering plan, where permitted by verifier risk assessment. |
| ISO/IEC 17029:2019 / ISO 14065:2020 | External verification-body competence, impartiality and consistent operation evidence. |
| ISO 14066:2023 | Verifier-team/technical-expert/independent-reviewer competence evidence. |

The W3C models are not storage products; the ISO evidence standards are not a substitute for application-level tenancy, retention or cryptographic key controls. ISO/IEC 17029, ISO 14065 and ISO 14066 inform the qualification/competence evidence expected from external validation/verification bodies and teams; they do not certify Symphony. Standards alignment is not certification or accreditation.

## 3. Persistence and integrity contract

| Evidence | `evidence_items`, `evidence_versions`, `evidence_acquisition_events`, `evidence_derivations`, `evidence_custody_events`, `evidence_attestations`, `evidence_verifications`, `evidence_challenges` | Immutable versions/events; append-only custody/provenance; verifier authority and assurance state. |

Evidence identity/version, acquisition, derivation, custody, attestation, verification, challenge and correction must remain separately identifiable. Original evidence is retained; correction/supersession creates a linked version or event rather than rewriting history. Integrity digests establish byte-level consistency, not truth of the underlying assertion.

## 4. Command/event contract

| `Evidence.Acquire` / `Evidence.Derive` | Evidence and provenance | Source, collector, purpose, exact version, method, tool/version. |
| `Evidence.Attest` / `Evidence.Verify` | Assurance events | Signer/verifier authority, scope, independence and evidence version. |
| `Evidence.Correct` / `Evidence.Dispute` / `Evidence.Export` | Evidence lifecycle | Append-only correction, challenge, retention and export rules. |

## 5. Assurance authority

- Self-attestation is an assertion by the submitter; it is not independent verification.
- Cooperative internal verification is an authorised cooperative process and must be labelled as such.
- Independent verification requires a recorded external mandate, scope, method and applicable independence/competence controls.
- A verifier cannot verify outside the assigned scope or approve their own evidence where independence is required.
- Findings, assurance outcomes, qualifications, disputes and corrections preserve their own versions and authority evidence.

## 6. Export and disclosure

Evidence exports are purpose/recipient/scope-bound and contain selected evidence versions, provenance, custody, integrity metadata, source coverage and limitations. External recipients receive only authorised derived outputs or recipient-owned packages.

## 7. Acceptance coverage

Primary QA card: E01. Functional coverage: AT-014–020, AT-024, AT-036–040 and related disclosure scenarios. NFR coverage includes NAT-003, NAT-014, NAT-015 and NAT-016 where applicable. Exact scenario ownership is authoritative in PRS §13.

## 8. Open gates

PB-03 privacy/legal role and retention requirements; PB-01 where land-authority evidence is part of an evidence assertion; PB-08 legal-form-specific evidentiary requirements; PB-10 where quantitative retention/performance/recovery criteria apply. No fixed retention duration or legal admissibility claim is invented here.
