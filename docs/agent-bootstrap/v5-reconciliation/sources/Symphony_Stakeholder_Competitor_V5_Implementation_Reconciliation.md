# Stakeholder and Competitor Capability Reconciliation — V5 Implementation Additions

**Status:** Draft implementation-planning addendum; not an approved BRD/PRS/SDD baseline and not evidence of implementation or test execution.
**Source:** `Finding-missing-features-from-competitors.md`, reviewed against the supplied `Prototype-V5-Reviewed.zip` source tree, V5 PRS/SDD, WPs, migrations, repositories, routes and QA inventory.

## 1. Governing architecture decision

Retain one canonical schema and evidence model. Reuse it through versioned projections, controlled disclosure, APIs/adapters and orchestrated workflows. Competitor-specific or stakeholder-specific data copies are prohibited unless a source system is authoritative for that record and Symphony imports it with provenance. A projection is a read model; it does not itself create a workflow, guarantee reliable delivery, grant authority, or execute a transaction.

## 2. Reconciled findings and implementation disposition

| Finding | Evidence in current code/specification | Classification | Implementation home | Priority | Decision / acceptance |
|---|---|---|---|---|---|
| Member smartphone self-onboarding and personal workspace | PRS has member self-attested profile and workspace projection; membership profile exists. The reviewed implementation does not demonstrate a full member login/account provisioning flow bound to that profile. | Implementation gap / bounded scope elaboration | WP-V5-01; `FR-ID-012`, `FR-ID-015` | Immediate for distributed onboarding | Add `AT-084`. Must link auth identity to existing person/member profile, remain in cooperative tenant, and never create a legal sole-proprietor enterprise or new tenant as an enrolment side effect. Product/security owner must approve invitation and recovery model. |
| Effective-dated person-enterprise authority | Migration `0050` stores authority and authority_source, but no validity interval or exact evidence-version reference. Some consumers select an earliest relationship rather than resolving role/time validity. | Implementation gap | WP-V5-01; `FR-ID-010`; WP-V5-02 consumer | Immediate before authority-dependent land/enterprise decisions | Add `AT-085`; add effective dates, revocation and exact evidence linkage using existing relationship/evidence model. Resolve conflicting records explicitly. |
| End-to-end evidence acquisition | `EvidenceObjectStore` has GET/DELETE only; member claim `evidence_ref` is text, not exact version FK; SDD names `evidence_acquisition_events`, but no migration creates it in inspected sequence; offline command replay is not file upload. | Implementation gap | WP-V5-04; `FR-EVD-001/002`; WP-V5-01 member claim linkage | Immediate | Add `AT-086`: resumable upload, quarantine, validation, malware/content scan, server digest, immutable original, append-only acquisition events, exact version links, idempotency and offline retry. |
| Evidence-level authorisation | Capacity grants and verifier mandates already exist. Need consistent server-side evaluation for exact resource/version/action/purpose/scope/time and revocation. | Implementation elaboration | WP-V5-04 primary; WP-V5-07/08 supporting | Immediate before external evidence reuse | Add `AT-087`; extend existing grants/mandates; do not create a second authorisation subsystem. |
| Institutional projections and provider exchange | SDD already specifies disclosure authorisations, projection profiles/runs, issued/imported packages and provider submissions. AT-016 is an approved WP-V5-04 exception assigned to WP-V5-07 implementation. | Planned scope plus implementation gap | WP-V5-07; `FR-XCH-*`, `FR-TA-*`; WP-V5-04 retains AT-016 acceptance | Immediate for independent provider workflow; broader connector ecosystem later | Preserve AT-016 ownership/handoff. Do not describe the whole exchange model as absent. |
| Event delivery and connector reliability | `outbox-worker.ts` is a stub: polls pending rows and marks them delivered; no scheduler or consumer dispatch. | Implementation gap | WP-V5-07 delivery semantics; WP-V5-08 NFR/security | Immediate before production integrations | Add `AT-088`: dispatch, retry/backoff, idempotency, dead-letter, telemetry, revocation and recipient acknowledgement. |
| General integration connector ecosystem | Versioned APIs/exchange are specified, but broad self-service connector registry, credential broker, connector marketplace and third-party installation lifecycle are not fully specified. | Deliberate product boundary / possible new scope | Institutional Exchange / Integration Ecosystem; candidate SDD addendum | Later | Minimal connector metadata for controlled exchange belongs to WP-V5-07. Broader connector ecosystem needs approved SDD addendum, threat model, API contract and operating model. |
| Multi-stakeholder requirement mapping | Requirement catalogue and applicability are specified; current code does not yet demonstrate multi-profile enterprise evidence-gap comparison. | Implementation gap within existing scope | WP-V5-06; `FR-CMP-001–007`, `AT-048`; WP-V5-07 projections | Immediate foundation; two-lender pilot comparison requires explicit PO approval | Add `AT-089`: same canonical evidence can support multiple versioned requirement sets with criterion-specific applicability, exact evidence versions, assurance/freshness and gaps. No credit score, creditworthiness label or approval prediction. |
| Buyer/off-taker instruction extraction and discrepancy monitoring | Buyer profiles/product specs and production/quality records are specified, but no complete document extraction/confirmation and matching workflow is evidenced. | Implementation gap within existing scope | WP-V5-06; `FR-EXT-001`, `FR-OPS-007/008`; AT-072 plus new AT | Later, promote to Immediate if pilot depends on buyer compliance | Add `AT-090`: preserve original version, capture/extract source-linked criteria, human confirmation, compare with plans/forecasts/activities/lots/samples, classify discrepancies. |
| Procurement, inventory, assets, production, finance and supply chain | These are already specified under WP-V5-06 and existing ATs (AT-051/053/072/073/076/077); the prior activity-application slice adds only a typed scaffold and source references. | Planned scope; partial implementation | WP-V5-06 | Later, with selected pilot slices promoted by owner | Do not create duplicate schemas. Complete canonical records and foreign-key/source reconciliation; AT-077 must cover input issue vs application and lot genealogy. |
| Marketplace transactions | Projections can expose listings, suppliers, buyers and evidence, but matching, negotiation, offers, commissions, payments, settlement and disputes are transactions, not read projections. | Deliberate product boundary / new scope | Institutional Exchange / Marketplace | Good to have / later decision | No implementation added. Requires explicit commercial scope, funds/settlement responsibility, dispute policy, legal review, fraud controls and SDD addendum before a WP is created. |
| ZGFT / framework alignment claims | Onboarding evidence can support many criteria, but eligibility is not alignment; criterion-specific technical screening, DNSH, safeguards and disclosures remain assessment obligations. | Deliberate assurance boundary | WP-V5-06 requirement catalogue + WP-V5-04 assurance + WP-V5-07 projections | Immediate design guard; later framework content | AT-089 prohibits inferred alignment/certification. Framework versions and criterion evidence/limitations must be explicit. |

## 3. New acceptance scenarios

The following scenarios are added to the V5 acceptance inventory as `NOT_IMPLEMENTED` and `NOT_EXECUTABLE`. They are test contracts, not claims that implementation or execution has occurred.

| AT | Primary owner | QA card | Purpose |
|---|---|---|---|
| AT-084 | WP-V5-01 | B01 | Member account/workspace provisioned against existing person/member profile; no duplicate legal entity or tenant. |
| AT-085 | WP-V5-01 | B03 | Effective-dated, evidence-backed person-enterprise authority. |
| AT-086 | WP-V5-04 | E01 | Complete original-file acquisition, offline/resumable upload, provenance and exact-version claim linkage. |
| AT-087 | WP-V5-04 | E01 | Evidence-version/action/purpose-scoped authorization using existing grants and mandates. |
| AT-088 | WP-V5-07 | X01 | Reliable institutional delivery and connector lifecycle; WP-V5-08 supports NFR acceptance. |
| AT-089 | WP-V5-06 | P01 | Reuse canonical evidence across multiple stakeholder/framework requirement profiles. |
| AT-090 | WP-V5-06 | F01 | Source-linked buyer instruction capture and production/quality discrepancy workflow. |

## 4. Work-package changes

- **WP-V5-01:** add AT-084/085; account binding is an explicit member access capability, not automatic legal enterprise formation. Relationship validity and evidence are an implementation correction under FR-ID-010.
- **WP-V5-04:** add AT-086/087; acquisition is a complete pipeline, not merely an upload endpoint. Preserve existing capacity-grant and verifier-mandate architecture.
- **WP-V5-06:** add AT-089/090; make the requirement catalogue reusable across stakeholder profiles and turn buyer documents into confirmed structured requirements linked to operational evidence.
- **WP-V5-07:** add AT-088; implement reliable dispatch around already-specified projections/packages/provider submissions. AT-016 remains WP-V5-04 primary acceptance with WP-V5-07 implementation.
- **WP-V5-08:** support AT-088 reliability, observability, security and recovery assertions.

## 5. What does not justify a new canonical model

Do not create separate COPA, Vanta, Drata, M-Files, Farms 360, lender, DFI, TA-provider, programme or taxonomy schemas. Represent each as a recipient, provider, requirement profile, projection profile, adapter or workflow over canonical records. An external operational system may remain authoritative for its own transactions; Symphony imports only the agreed data with source attribution, timestamps, schema/adapter version and correction semantics.

## 6. Decisions requiring explicit approval

1. Member account invitation/provisioning and recovery model, including who can initiate it and what happens when cooperative membership ends.
2. Whether two-lender comparison is included in the pilot or remains later under P2 lender dossier scope.
3. Whether buyer-document extraction/discrepancy detection is required for the current pilot; if yes, promote AT-090 and the relevant AT-072 slice to Immediate.
4. Which integrations are pilot-critical and which are later; no connector is enabled without an owner, data contract, purpose, scope, credential owner, revocation path and operational support model.
5. Whether Symphony will ever intermediate marketplace transactions; no marketplace transaction subsystem is implied by this addendum.

## 7. Verification and status discipline

- All seven new ATs are specification-only, `NOT_IMPLEMENTED`, `NOT_EXECUTABLE`; no step definitions are claimed.
- WP-V5-01/04 accepted or in-progress status must not be rewritten as complete after these new scenarios are added; they create explicit follow-up/reopen obligations.
- WP-V5-06/07/08 remain planned/not started in the supplied status baseline.
- The existing inventory validator must be run; its pass proves mapping consistency only, not scenario execution.
- No BRD/PRS/SDD baseline is silently rewritten. If owner approves member account provisioning beyond current FR-ID-012/015, or broad connector registry/marketplace transactions, raise a controlled SDD addendum/change request before implementation.
