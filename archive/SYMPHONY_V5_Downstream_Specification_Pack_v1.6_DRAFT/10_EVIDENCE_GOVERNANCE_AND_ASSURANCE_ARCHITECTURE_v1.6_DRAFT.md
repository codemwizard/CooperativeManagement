# 10 — Evidence Governance and Assurance Architecture

**Document ID:** SYMPHONY-EVD-ARCH-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.6 → PRS v1.6 → SDD v1.6. This supplement elaborates, but does not amend, those documents.  
**Status:** Controlled downstream design draft; legal, privacy, retention, key-management and external assurance gates remain open.

## 1. Purpose and boundary

This document elaborates the evidence model required by BRD §§11–14, PRS §§7–9 and SDD §§4.4, 7, 8, 14 and 15. It defines evidence identity, acquisition, provenance, custody, integrity, attestation, verification, correction, challenge, retention and disclosure. It does not make Symphony an auditor, verifier, certification body, accreditation body or source of legal truth.

Evidence lifecycle, assurance level and challenge/dispute status are separate dimensions. A single status field must not collapse them.

## 2. Normative evidence principles

1. Preserve the original source object and its acquisition context; derived artefacts must link to their source and processing activity.
2. Record who created, submitted, acquired, transformed, reviewed, verified, exported or disclosed an evidence object, under what authority and for what purpose.
3. Record occurred time separately from platform-recorded time; preserve late/offline capture context.
4. Use immutable versions and append-only custody/assurance events. Corrections create a new version or superseding event; they do not silently overwrite the historical object.
5. Distinguish self-attestation, cooperative internal verification and independent external verification.
6. A file digest supports integrity checking but is not, by itself, a digital signature, proof of authorship, or proof that the underlying claim is true.
7. Evidence disclosure is governed by tenant, purpose, recipient, lawful basis/agreement, data class, scope, period and applicable consent/authority.
8. Retention and deletion are governed by the applicable legal/contractual schedule, legal hold and data-controller/processor roles; the platform must not invent a universal retention period.

## 3. Standards alignment and limits

The PRS §7.2 standard set is retained as the baseline:

| Reference | Intended use in Symphony | Boundary / caution |
|---|---|---|
| W3C PROV-DM / PROV-O | Provenance entities, activities, agents, derivation and attribution. | Provenance model, not a storage engine or legal assurance standard. |
| W3C Verifiable Credentials Data Model 2.0 | Structured issuer/holder/verifier claims where credential form is appropriate. | Not every evidence item is a credential. |
| W3C Verifiable Credential Data Integrity 1.0 | Cryptographic proof for supported credentials/documents. | Proof suite and key-management choices require separate approval. |
| ISO/IEC 27037:2012 | Identification, collection, acquisition and preservation of potential digital evidence. | Does not determine domain truth or retention periods. |
| ISO/IEC 27042:2015 | Analysis and interpretation, including continuity, validity, reproducibility and repeatability. | Record methods, tools, versions and limitations. |
| ISO 19011:2026 | Audit principles, audit programme management and auditor competence guidance. | Not a verifier accreditation scheme. |
| ISO 14064-1:2018 / -2:2019 / -3:2019 / -5:2026 | GHG inventory, project quantification, verification/validation and remote verification techniques when GHG claims are in scope. | Domain-specific; does not make all Symphony evidence GHG evidence or independently verified. |
| ISO/IEC 17029:2019; ISO 14065:2020; ISO 14066:2023 | External validation/verification body and team competence/impartiality context. | Applies to relevant external conformity-assessment bodies/teams, not Symphony certification. |

Standards alignment, implementation conformance, independent conformity assessment, accreditation and certification are distinct. Check current editions and applicability before release. No blanket certification claim is permitted.

## 4. Evidence object and metadata contract

An evidence object must carry, as applicable:

- stable tenant-local evidence identifier and immutable version identifier;
- evidence class/type, subject/resource association and classification;
- source/origin, capture channel, source system/device and source identifier where safe;
- submitter/acquirer identity, authority and role;
- `occurred_at`, `captured_at`, `received_at` and server `recorded_at` where applicable;
- original media/document reference, media type, byte length and cryptographic digest;
- acquisition method, collection context, location context and device metadata subject to minimisation;
- provenance links to source entities, processing activities, responsible agents and derived outputs;
- custody events, integrity checks and verification/attestation events;
- legal basis/purpose, access classification, disclosure restrictions and retention class;
- correction, supersession, dispute and disposition references.

Missing or inapplicable fields must be explicit; the implementation must not fabricate a value to satisfy a schema.

## 5. Lifecycle, assurance and challenge dimensions

### 5.1 Lifecycle

`captured → uploaded → pending_review → accepted/rejected → superseded/expired` (with transitions constrained by the evidence class and workflow). Deletion/disposition is a separately authorised event and may be restricted by legal hold.

### 5.2 Assurance

- `self_attested`: the subject or authorised submitter asserts the information. Upload is not verification.
- `document_supported`: supporting documentary material is attached; this does not itself establish independent verification.
- `platform_validated`: automated validation has checked format, consistency or rules; this is not substantive verification.
- `cooperative_internal_verified`: an authorised cooperative field officer records the check, method, evidence and result. This is cooperative-level internal verification, not independent verification.
- `independently_verified`: an external verifier with a separately recorded mandate, scope, competence/authority and independence basis records a result against a specific evidence version.

### 5.3 Challenge

`not_disputed → disputed → resolved` is orthogonal to lifecycle and assurance. A disputed item remains historically available to authorised reviewers; a dispute does not erase the underlying evidence or automatically revoke unrelated records.

## 6. Acquisition, provenance and custody

Every acquisition event records actor, authority, method, source, time, channel, reason/purpose, source version and integrity result. Offline acquisition preserves original `occurred_at` and later `recorded_at`; synchronisation must not rewrite the original capture time.

Derived evidence (transcription, translation, extracted field, report, geospatial transformation, summary or calculation) must identify:

- parent/source evidence version(s);
- processing activity and purpose;
- tool/service and version/configuration;
- responsible agent/service identity;
- processing timestamps and output digest;
- limitations, warnings and human review/approval where required.

Custody events are append-only and ordered. A custody transfer records releasing and receiving parties, authority, time, object/version, integrity check and acknowledgement. Failed integrity checks quarantine the object and prevent it from being represented as intact.

## 7. Verification workflow and independence

| Stage | Actor | Permitted result | Must not be represented as |
|---|---|---|---|
| Member upload / declaration | Member or authorised submitter | Self-attested claim | Cooperative or independent verification |
| Cooperative field-office check | Authorised cooperative field verifier | Cooperative internal verification | Independent verification |
| External verification | Properly mandated external verifier/VVB | Independent verification within mandate and scope | A guarantee, loan approval or statutory decision by Symphony |

External verification records must include verifier identity, organisation, mandate, scope, independence/conflict declaration, criteria, method, sample/limitations, result, reviewer and evidence version. The external party receives only authorised source-generated projections or recipient-owned packages; it does not gain direct access to the source tenant.

## 8. Correction, versioning and disputes

Corrections create a new immutable version or explicit correction event. The old version remains resolvable for historical findings and decisions. A dispute records challenger, grounds, time, affected claims, evidence and resolution authority. Resolution may uphold, amend, supersede or reject a claim, but must not silently mutate prior assurance history.

## 9. Retention, deletion and data-subject rights

Retention classes, statutory/contractual holds, controller/processor allocation, lawful basis and disposition authority are unresolved where the source documents say they are unresolved. Before real personal data is activated, the implementation must have a data-class/purpose/retention matrix and approved data-subject request workflow. A deletion event must preserve only the minimum audit evidence legally permitted; pseudonymisation/anonymisation must not be assumed equivalent to deletion without approved criteria.

## 10. Disclosure and export

Evidence export is an allow-listed, purpose-bound operation. Export manifest records scope, recipient, purpose, authority, included object/version IDs, provenance, custody summary, digests, schema version, generation time and limitations. A recipient-owned copy is governed by recipient retention and disposition. Source revocation prevents future retrieval/issuance but cannot unilaterally erase an already imported recipient copy.

## 11. Required acceptance coverage

Primary scenarios: AT-014–020, AT-023–024, AT-036–040 and AT-064; NFR procedures NAT-003, NAT-014 and NAT-015. QA card: E01, with R01/X01 support where indicated in the PRS. No scenario is passed until executable test evidence is recorded.

## 12. Open gates

- Approved data-classification, purpose and retention schedule.
- Controller/processor and independent-controller role allocation per workflow and contract.
- Key-management, signature and credential proof-suite selection.
- External verifier mandate, competence, independence and accreditation requirements by use case.
- Applicable legal and programme-specific evidence requirements.

**Authority rule:** If this supplement conflicts with BRD, PRS or SDD v1.6, the core document controls and this supplement must be corrected.
