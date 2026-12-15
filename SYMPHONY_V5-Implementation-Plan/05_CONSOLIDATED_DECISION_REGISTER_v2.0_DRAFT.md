# 05 — Consolidated Decision Register

**Document ID:** SYMPHONY-DEC-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose and interpretation

This is the canonical downstream index of the decisions and unresolved matters stated in BRD/PRS/SDD v2.0. It preserves source identifiers rather than inventing a new DEC alias namespace. A decision being resolved for design does not prove implementation, legal sufficiency, external agreement, or release acceptance.

## 2. Identifier and authority rules

- `Q-01`–`Q-12` are BRD owner-question identifiers; the recorded answers are carried as resolved product/architecture direction where the BRD says so.
- `OD-01`–`OD-10` are owner-direction identifiers retained as aliases; `OD-05` is a resolved architectural decision, not an open blocker.
- `ADR-V5-001`–`ADR-V5-013` are the canonical SDD architecture decision identifiers. Deprecated decision aliases are not canonical; new downstream references use only `ADR-V5-001`–`ADR-V5-013`.
- `DEC-V5-009` identifies the governance audio processing decision.
- `PB-02` is closed and excluded from active blocker lists. `PB-01` and `PB-03`–`PB-11` remain open as described by the BRD/PRS.
- `DEP-01`–`DEP-08` are implementation dependencies, not unresolved owner decisions.

## 3. BRD owner questions Q-01–Q-12

| ID | Decision / question | Current disposition |
| --- | --- | --- |
| Q-01 | What is the project geography and location cardinality? | RESOLVED: project-to-site and project-to-area are many-to-many; projects may span non-contiguous sites; sites may host multiple projects; the same model applies in the pilot. The former one-anchor rule and DEC-PRJ-04 are superseded. |
| Q-02 | Who owns cooperative-created and farmer/enterprise-created projects? | RESOLVED: the owning enterprise/profile is explicit and distinct from funder, site owner, land-use authority and participants. Cooperative-created projects are cooperative-owned; member-owned projects remain member-owned; registered enterprise projects remain in their own tenant. |
| Q-03 | How may information be observed by an external tenant? | RESOLVED: source-generated projections are allowed; packages are an alternative delivery mode. External tenants never receive direct source-tenant access. |
| Q-04 | Can a member participate in multiple projects? | RESOLVED: yes; many-to-many through explicit, scoped assignments. |
| Q-05 | How is a registered sole-proprietor business represented? | RESOLVED as a distinct enterprise/business profile and Symphony tenant linked to the natural person. Legal note: business-name registration does not by itself create a separate body corporate; the platform tenant is not a legal-personhood assertion. |
| Q-06 | What governance mechanics apply to companies? | RESOLVED: reuse common workflow mechanics only; company authority, titles, directors, secretary, shareholders/beneficial owners, board resolutions, delegation and signing mandates remain company-specific. |
| Q-07 | Where is meeting audio processed? | RESOLVED by DEC-V5-009: capture may be offline; all transcription, translation and extraction processing is server-side after upload; original audio is preserved; human review/approval is mandatory. Provider and accuracy targets remain open. |
| Q-08 | What is the code-switching release posture? | RESOLVED: discovery/trial only until a reliable mitigation is evaluated; do not claim production-ready code-switching. |
| Q-09 | What is the official working translation? | RESOLVED: English is the platform working translation; preserve original audio and original-language source. |
| Q-10 | What does cooperative membership expose from a member's own project? | RESOLVED: a project created by a member under the member operating profile inside the cooperative tenant is affiliated/observable by default, but is not thereby cooperative-owned. A separately registered enterprise tenant is not directly visible; it exchanges only authorised projections/packages. |
| Q-11 | How is TPIN treated? | RESOLVED: flag as missing where applicable; do not make it a universal member/profile enrolment blocker. Apply configured legal/institution/transaction gates only where validated. |
| Q-12 | How is independent enterprise self-registration treated? | RESOLVED: full V5 product capability, outside pilot KPIs/journeys unless separately approved; normal authority and permission rules apply when invoked. |

## 4. Owner directions OD-01–OD-10

| Decision | Resolution to carry into PRS/SDD | Remaining work |
| --- | --- | --- |
| OD-01 — Person, enterprise and tenant identity | Person identity is distinct from business/enterprise profile and legal form. NRC/passport identifies a natural person; PACRA company/business-name records identify the applicable registered profile; other organisations use the competent registrar/constituting evidence. A separate Symphony tenant is a security boundary, not proof of separate legal personality. | Validate legal-form/registration rules against current Zambian law before enforcement. Keep identity records tenant-local and do not create cross-tenant person foreign keys or global identity matching. |
| OD-02 — External stakeholder access | NABII, DFI/lender, VVB/verifier, TA provider, buyer, sponsor and union TA receive reports/projections generated by the source tenant’s own authorised reporting service. They do not access the cooperative’s platform, source database or raw source records. They return recommendations/findings through controlled submissions/workflows. | Implement source-side reporting service, recipient portal and return-submission workflow; validate each disclosure purpose, authority and lawful basis. |
| OD-03 — Projection versus package / C4 | A projection and a snapshot package are two delivery modes of a source-generated, authorised disclosure. A live/on-demand projection does not violate C4 if the source tenant executes a predefined allow-listed query under its own scoped service identity and returns only derived output; the recipient has no source-tenant principal or query path. Packages remain an option and are imported as recipient-owned copies. | Implement revocation, cache invalidation, freshness, provenance and recipient-copy semantics. Never claim an issued copy can be unilaterally recalled. |
| OD-04 — Same physical site across tenants | Within one tenant, multiple projects may reference the same tenant-local Site row. Across tenants, the same real-world place is represented by separate tenant-owned Site records; no foreign key or shared mutable Site row crosses tenant boundaries. A lease of part of a farm to another enterprise is supported through the lessee's tenant-local site/area record and lease evidence. | Implement tenant-local geometry and authority checks. Cross-tenant overlap detection requires a separately approved privacy-preserving service and is not assumed. |
| OD-05 — Minimum land size | The project-creating entity must own or legally control one contiguous qualifying core site meeting the default 5 ha minimum; non-contiguous activity hubs are excluded from eligibility area; threshold remains policy-configurable. | Owner decision resolved 13 December 2026. Implement creator-based, single-contiguous-site assessment; legal sufficiency of evidence types remains under PB-01. |
| OD-06 — Activity/project relationship | Ordinary activities have one project context. Shared activities/resources/costs/outputs that support multiple projects are represented through an explicit shared-allocation record with project allocation lines. Both patterns are required concurrently. | Implement source-event uniqueness, allocation basis, effective period, approval and reconciliation. |
| OD-07 — Pilot geography | The many-to-many project/site/area/member/activity model applies in the pilot; there is no one-site-per-project pilot restriction. | Pilot operations must capture all relevant sites, member assignments and activity locations. |
| OD-08 — Assurance lifecycle | Member submission is self-attestation; cooperative field-office verification is internal cooperative verification; external verification is independent only where mandate, scope and independence are recorded. | Implement separate lifecycle, assurance and challenge states with full evidence provenance. |
| OD-09 — Cross-cooperative reporting | Each tenant exports an indicator package; aggregation is performed on imported recipient-owned copies. | Define indicator package schema, version, provenance, import integrity and aggregation lineage in downstream specifications. |
| DEC-V5-009 — Governance audio processing | Capture may occur offline; all transcription, translation and decision extraction are server-side after upload. Preserve original audio and require human review/approval before formal effect. | Provider, hosting/residency, accuracy and code-switching mitigation remain external/configuration gates. |
| OD-10 — New PRS requirement IDs | The v2.0 PRS retains and uses the FR-GEO, FR-ACT, FR-SCP, FR-EVD, FR-TEN, FR-XCH, FR-GVC and FR-TA requirement identifiers in the reconciled requirement catalogue. | Keep these IDs consistent across the PRS, SDD and Master Traceability Matrix; regenerate downstream artefacts from the approved core documents after sign-off. |

## 5. Canonical architecture decisions ADR-V5-001–ADR-V5-013

| ADR | Decision | Rationale / constraints |
| --- | --- | --- |
| ADR-V5-001 | Tenant-local person and enterprise identity | Avoid global cross-tenant identity references; distinguish natural person, business profile, legal entity and tenant. |
| ADR-V5-002 | Project geography is many-to-many | A cooperative project spans multiple non-contiguous member farms; one site may support multiple projects. No single anchor. |
| ADR-V5-003 | Activity context is project-owned or shared-allocation-rooted | Support both normal project activities and one source event allocated across projects without duplication. |
| ADR-V5-004 | Tenant-local Site representation across tenants | Same physical location may be used by different enterprises; each tenant owns its own Site/Area record and land-use evidence. |
| ADR-V5-005 | Source-generated projections are allowed under C4 | Source tenant executes predefined report under restricted service identity; recipient receives only derived output. |
| ADR-V5-006 | Snapshot packages are optional recipient-owned copies | Same report definitions can generate projections or packages; revocation cannot erase already issued recipient copies. |
| ADR-V5-007 | Evidence assurance dimensions are separate | Self-attestation, cooperative internal verification and independent verification have different authority/provenance. |
| ADR-V5-008 | Company governance is legal-form-specific | Common workflow mechanics do not transfer cooperative authority semantics to companies. |
| ADR-V5-009 | Audio processing is server-side only | Offline capture is allowed; processing starts after upload; original is preserved; human approval is required. |
| ADR-V5-010 | No legacy project compatibility layer | V5 project/site/activity schema and data are absent in supplied Phase 1 baseline; build the target model directly. |
| ADR-V5-011 | Indicator aggregation uses imported packages | Aggregator operates on recipient-owned copies, not direct source-tenant reads. |
| ADR-V5-012 | NFR numeric targets require approval | Do not turn proposed thresholds into release gates without approved workload, measurement and values. |
| ADR-V5-013 | Project-initiation eligibility uses the creator's contiguous qualifying core site | Default 5 ha; creator owns/legally controls one contiguous core site; non-contiguous parcels and activity hubs excluded; leased parcels count only when controlled and contiguous; overlapping area counted once; same site may support multiple projects with separate authority records. |

## 6. Governance audio decision

**DEC-V5-009 — Server-side governance audio processing.** Capture may occur offline; original audio is preserved; transcription, translation and decision extraction occur server-side after upload; outputs remain derived evidence; human review and authorised approval are required before transcript-derived decisions or policies take effect. Nyanja and Chewa are initial input languages; English is the working translation. Provider, hosting/residency, retention, cost, language accuracy and code-switching mitigation remain open under PB-04.

## 7. Implementation dependencies DEP-01–DEP-08

| ID | Dependency | Why required | Minimum implementation evidence |
| --- | --- | --- | --- |
| DEP-01 | Tenant-local person, legal-form and enterprise identity | Prevent person/entity conflation and cross-tenant identity leakage. | Tenant-local uniqueness, verified relationships, legal-form profiles and cross-tenant negative tests. |
| DEP-02 | Many-to-many project geography and land-use authority | Support multi-farm cooperative projects, multiple projects per site and leased areas. | ProjectSite and ProjectSiteArea associations, effective dates, authority records, overlap review and no single-anchor constraint. |
| DEP-03 | Activity, participant, location and shared-allocation attribution | Avoid duplicate or misallocated activity, cost, output, input and asset records. | Multi-location/member tests; shared allocation reconciliation; project-level derived totals. |
| DEP-04 | Versioned contribution scope | Govern member/participant actions at activity, record, operation, location and time scope. | Immutable scope versions, server-side enforcement, immediate revocation and sync re-authorisation. |
| DEP-05 | Evidence acquisition, assurance and custody | Preserve evidentiary value and distinguish internal from independent verification. | Append-only acquisition/custody events, integrity checks, assurance authority, correction/dispute and export tests. |
| DEP-06 | Source-generated projection and exchange | Permit institutional/provider collaboration without direct external tenant access. | Source-side allow-listed reporting, recipient-only output, audit, revocation, package import and remediation return tests. |
| DEP-07 | Legal-form governance and authority | Avoid applying cooperative authority rules to companies or other entities. | Separate governance profiles, authority instruments and cross-form denial tests. |
| DEP-08 | Server-side audio processing | Preserve original audio and control processing/privacy. | Offline capture, upload, server-side job lifecycle, versioned transcript/translation, human review and approval tests. |

## 8. Active policy/legal/commercial/release blockers

| ID | Issue | Development treatment | Must be resolved before |
| --- | --- | --- | --- |
| PB-01 | Acceptable site/plot tenure and land-use authority evidence for titled, customary, leased, licensed and consent-based use. | Model configurable authority types and synthetic evidence; do not claim legal sufficiency. | Live site/project activation where the evidence type is relied on. |
| PB-03 | Data-protection roles, lawful bases, consent notices, retention, data-subject rights and cross-border processing. | Build policy hooks and use synthetic data. | Real personal/audio data and external disclosure. |
| PB-04 | Audio provider, hosting/residency, accuracy, cost and Nyanja/Chewa performance. | Build server-side provider-neutral job adapter and simulated responses. | Production transcription/translation. |
| PB-05 | Mucha/Chance for Change written and executed buyer terms, quality schedule, exclusivity, volumes, payment and dispute process. | Model indicative/pending/contracted states; do not treat supplied templates or user-stated prices as executed contracts. | Binding buyer selection and delivery under contract. |
| PB-06 | Kawaida supplier/financing identity, catalogue, rates, deposit, fees, tenor, security, installation and warranty. | Use configurable supplier/financier profiles and simulated offers. | Procurement or financing commitment. |
| PB-07 | Cooperative guarantee instrument, mandate, liability and default/cure treatment. | Develop complete workflow using simulated instruments and authority inputs. | Any live guarantee or borrowing representation. |
| PB-08 | Zambian legal requirements by entity form, NGO/association registration, beneficial ownership, tax and statutory obligations. | Maintain source-linked configurable requirement catalogue with legal-validation status. | Enforcing legal checklist or representing compliance. |
| PB-09 | Commercial sustainability, pricing, payer, licensing, fees and revenue units. | Keep as business-model blocker; do not introduce unapproved billing/subscription functionality. | Business model approval and commercial launch. |
| PB-10 | Numerical NFR thresholds: availability, performance, scale, offline, backup, RPO/RTO and recovery. | Specify measurement procedures; numeric values remain unapproved and must not be treated as pass thresholds. | Pilot/production release acceptance. |
| PB-11 | PACRA, ZRA, banking/mobile-money and other external API availability/terms. | Use assisted verification and controlled imports until integration is approved. | Production connector activation. |

## 9. Explicit closed dependency

**PB-02 — CLOSED.** Project initiation eligibility is measured against the project-creating entity/profile and one contiguous qualifying core site, with a default configurable 5 ha threshold. Non-contiguous parcels and activity hubs do not aggregate into eligibility area. Legal sufficiency of land-use evidence remains separately open under PB-01.

## 10. Status discipline

Use `RESOLVED` only for the design disposition stated by the upstream authority. Use `OPEN` or `PARTIALLY RESOLVED` where the source says a legal, policy, commercial, provider, privacy or approval gate remains. Do not infer closure from implementation progress or the existence of a table/route.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
