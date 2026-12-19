# SYMPHONY V5 — Controlled Decision, Implementation & Remediation Assessment

**Document ID:** SYM-V5-REM-001  
**Version:** 1.0 (assessment baseline)  
**Assessment date:** 17 December 2026  
**Status:** CONTROLLED DRAFT — SUBJECT-MATTER REVIEW REQUIRED  
**Supersedes:** `Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.md` and `.yaml` as the current assessment view, while preserving their source history and all 55 canonical identifiers.  
**Evidence baseline:** `Prototype.zip` supplied for this assessment.  

> **Authority warning:** This is an engineering remediation assessment and expert-informed development recommendation, not legal advice, a statutory interpretation opinion, a security certification, a financial-services approval, or a substitute for decisions by Symphony's accountable owner or qualified Zambian professionals. Every recommendation that has not been approved by its competent authority remains PROVISIONAL. No recommendation in this document closes a decision.

## Executive determination

The supplied repository shows meaningful Phase 0/Phase 1 foundations and active V5 work in WP-V5-00 and WP-V5-01. The existing tracker is now materially stale as an implementation-status view: it imports all 55 identifiers but marks every item `NOT_STARTED`, whereas the closeouts and source tree demonstrate implemented foundations, partial implementation and acceptance evidence. Conversely, the presence of a model, route, seed or test does not prove the full decision is implemented, formally accepted, legally approved or live-authorised.

**Critical current finding:** OD-08 / ADR-V5-007 is only partially implemented. The current `MemberClaim` model uses a single `state` (`asserted`, `pending_review`, `verified`, `disputed`, `rejected`) alongside an `assurance` value (`self_attested`, `cooperative_internal_verified`). This is useful but does not deliver the explicitly recommended orthogonal lifecycle, assurance, challenge and validity dimensions; independent verification authority/mandate/scope is also not fully represented. This must be recorded as a remediation item, not declared complete.

**WP status from supplied evidence:** WP-V5-00 development exit is accepted by owner direction after local independent follow-up review; hosted WP-start check was still pending in its closeout. WP-V5-01 current candidate has strong local acceptance evidence, but its evidence is internally inconsistent: the process-status table says hosted CI passed on the final candidate, while the same status document's narrative and WP-V5-01 closeout say candidate cb8187c5... was not pushed and had no hosted CI run. Treat exact-candidate hosted CI as UNVERIFIED until a run ID and artifact URL bound to that exact SHA are produced; formal exit also needs reviewer/owner records. WP-V5-02 has not started. Phase 0/1 regression and shared gates are reported passed for recorded candidates; this assessment did not rerun the repository test suites.

## 1. Scope, method and confidence

Reviewed the V5 consolidated decision register, prior Markdown/YAML tracker, Phase/WP governance model, implementation sequence, WP-V5-00 and WP-V5-01 cards and closeouts, Phase 2 execution/status documentation, traceability and QA inventory artefacts, plus selected source modules, migrations, tests and API/workspace routes. The source archive is a point-in-time snapshot; no live GitHub settings, CI provider, credentials, deployed environment or external institutional systems were queried.

Assessment labels mean: **Implemented** = relevant source and evidence demonstrate the scoped capability; **Partially implemented** = a meaningful subset exists but acceptance requirements are incomplete; **Designed** = documented but not coded; **Not started** = no implementation evidence in the reviewed scope; **Not evidenced** = cannot be verified from the supplied archive. These labels do not mean legally approved or production-ready.

## 2. Phase and work-package implementation assessment

### Phase 0 — shared foundations

The repository contains Phase 0 shared-gate manifests and scripts, toolchain/archive hygiene checks, architecture/dependency checks, migration safety and test contracts. Phase 0 is described as passed for its recorded candidate in the V5 process status. This is process and technical regression evidence, not proof of legal/privacy approval or production suitability. Preserve Phase 0 invariants: tenant context, migration discipline, domain boundaries, command handling, auditability and traceability.

### Phase 1 — identity, privacy and workflow foundations

Source evidence includes tenant context and isolation tests; authentication and credential lifecycle; identity/member operating profile; project membership/observation; a pure authorization policy engine with time-bounded capacity/delegation; privacy consent, retention, data-mode and key-provider abstractions; API identity workflows, member enrollment, project assignments, workspace context and masking serializers; database seeds for legal sources and membership rules. The Phase 1 regression gate and 35 mandatory BDD scenarios are reported passed in the status documentation. This is a substantive foundation, but it does not prove that every Phase 1 privacy obligation or every V5 decision has complete production acceptance.

### Phase 2 / WP-V5-00 — architecture and tenant foundation

Closeout records the shared command boundary (`CommandBus.dispatchOperational`), tenant invariants, ten DOM handoffs and AT-004 contract. The operational write path fails closed when required project/shared-allocation context is missing. Development exit is accepted locally following independent follow-up review and owner direction. OpenBao and SeaweedFS values are explicitly development defaults; hosted evidence retention and QA/UAT environment configuration remain unapproved. WP-V5-00 explicitly hands project/site/area and configurable land eligibility to WP-V5-02 and Activity API/shared allocation to WP-V5-03.

### Phase 2 / WP-V5-01 — person, membership and legal-form identity

Closeout records 21 primary scenarios (126 steps, zero skipped), 265 domain tests, API typecheck, 21 migration tests, PostgreSQL workflow/project assignment integration and five restricted-role cases on current evidence candidate `cb8187c5...`. It also records 16 sanitized artifacts uploaded/read back in the development evidence store. The current candidate's formal exit is pending: exact-candidate hosted CI evidence, owner-approved accepted-evidence retention/reviewer access, independent review on that exact SHA and owner exit decision. The later process status reports hosted CI passed but retains these formal-exit requirements. No inference of WP-V5-02 start-gate pass is permitted.

**WP-V5-01 implementation strengths:** tenant-local identity concepts; natural person distinct from enterprise profile; legal-form enum and registrar mapping; cooperative membership enrollment; claim provenance and internal verification; time-bounded capacity and TA scope policy; PostgreSQL workflow and project-assignment tests; fail-closed production bank-verification provider.

**WP-V5-01 limitations:** legal form/registrar mappings include code-level fixed values and need jurisdiction-effective configuration/legal review; generic `governanceProfile` is not a complete company/cooperative authority model; `MemberClaim` state dimensions are conflated; independent verifier mandate/scope/independence is incomplete; source-side projection/package semantics are supporting scenarios rather than full WP-V5-07 implementation.

**CI evidence contradiction requiring reconciliation:** `PROCESS_AND_CI_IMPLEMENTATION_STATUS.md` table rows state WP-V5-01 hosted CI passed on the final candidate, but the same file's narrative (and `WP-V5-01-IMPLEMENTATION-CLOSEOUT.md`) states current candidate `cb8187c5...` had not been pushed and hosted CI had not run; the closeout also says the historical hosted run lacks a run ID/artifact URL. Therefore this assessment does not mark exact-candidate hosted CI as verified. Require the run URL, workflow conclusion, artifact pointer and SHA binding before changing the evidence state.

## 3. Status model — keep decision, build and approval separate

Each item has independent dimensions: (1) canonical source disposition; (2) formal decision/approval status; (3) implementation state; (4) evidence state; (5) live activation state. A closed owner direction is not necessarily legally validated. A passed test is not a legal approval. A development exit is not release authorisation. A development override removes a stop condition on authorised development only; it does not close the underlying approval.

Recommended implementation statuses: `NOT_STARTED`, `DESIGNED`, `PARTIALLY_IMPLEMENTED`, `IMPLEMENTED_UNACCEPTED`, `TECHNICALLY_ACCEPTED`, `FORMALLY_ACCEPTED`. Recommended approval statuses: `UNRESOLVED`, `OWNER_DIRECTION_RECORDED`, `EXPERT_REVIEW_PENDING`, `EXPERT_REVIEWED_NOT_APPROVED`, `APPROVED_BY_COMPETENT_AUTHORITY`, `NOT_APPLICABLE_WITH_RATIONALE`. Recommended activation: `SYNTHETIC_ONLY`, `CONFIGURABLE_NOT_LIVE`, `DISABLED`, `APPROVED_FOR_PILOT`, `APPROVED_FOR_PRODUCTION`.

## 4. Central Policy, Rules and Configuration Management Layer (PRCML)

**Recommendation: establish a central Policy, Rules and Configuration Management Layer as a cross-cutting platform capability.** It must not be an unrestricted admin JSON editor. It is a typed, versioned, scope-aware, approval-controlled configuration service with deterministic evaluation and auditable publication.

### 4.1 Logical architecture

```text
Accountable Authority / Expert Review
             | signed approval + evidence
             v
Policy & Configuration Administration
  - proposal / compare / review / approval
  - versioning / effective dates / rollback
  - source citation / owner / review trigger
             |
             v
Policy Registry + Typed Configuration Store
  - policy definitions / rule sets / schemas
  - scope + precedence + applicability
  - immutable published versions
             |
             v
Policy Evaluation Service (PEP/PDP)
  - deterministic inputs / decision trace
  - deny-by-default for security controls
  - explainable result + policy version
             |
             v
Domain Services / Workflows
  Identity | Land | Evidence | Assurance | Eligibility
  Disclosure | Governance | Finance | Integrations | NFR
             |
             v
Audit / Decision Registry / Monitoring / Remediation
```

### 4.2 Configuration domains

| Domain | Examples | Required control |
|---|---|---|
| Legal/jurisdiction | legal form, registrar, evidence classes, legal requirement applicability | source-linked, effective-dated, counsel-approved |
| Institutional/programme | eligibility, required evidence, thresholds, review steps | institution/programme scope, authorised owner approval |
| Evidence/assurance | assurance levels, verifier qualifications, challenge paths | mandate/scope/conflict checks; immutable event history |
| Security/access | roles, scopes, purpose, disclosure, authentication | deny-by-default, privileged approval, independent security review |
| Data/privacy | lawful purpose, retention schedule, residency, processor/provider | DPO/legal approval, data-mode gate, no weakening statutory constraints |
| Operational | workflow states, escalation, service levels, approval quorum | versioned workflow definitions and transition guards |
| Integration/provider | endpoint, region, scopes, credentials reference, rate limits | secret manager, allow-list, contract/approval status |
| NFR/release | workload profile, RPO/RTO, availability/performance thresholds | measured baseline and release authority |
| Commercial | payer, fee units, price lists, contract states | commercial/legal/tax approval; no billing before sign-off |

### 4.3 Scope and precedence

Support global → jurisdiction → legal form → institution → programme → transaction type → tenant → project → user scopes. Precedence must be explicit and deterministic. A narrower scope may tighten a requirement but must not weaken mandatory law or security invariants. Global security constraints, tenant isolation, evidence integrity, audit immutability and server-side authorisation are non-overridable.

### 4.4 Typed configuration object

```json
{
  "configuration_id": "CFG-ELIG-001",
  "configuration_type": "ELIGIBILITY_RULE",
  "scope": {"jurisdiction": "ZM", "programme_id": null, "institution_id": null},
  "value": {"minimum_area": 5, "unit": "hectare", "contiguity_required": true},
  "status": "PROVISIONAL",
  "approval_status": "PENDING_EXPERT_REVIEW",
  "source_decision_ids": ["ADR-V5-013", "OD-05", "PB-02"],
  "policy_version": 1,
  "effective_from": null,
  "effective_until": null,
  "live_enforcement": false,
  "approved_by": null,
  "review_required": true
}
```

This is illustrative. Production schema must use typed JSON Schema/contract validation, immutable version records, signed approval events and runtime validation. Do not permit arbitrary executable expressions or admin-supplied code. Secrets must be references to a secret manager, never configuration values.

### 4.5 Policy lifecycle

`DRAFT → SUBMITTED_FOR_REVIEW → EXPERT_REVIEW → APPROVED/REJECTED → SCHEDULED → PUBLISHED → SUPERSEDED/REVOKED`. Each transition records actor, authority, evidence, time, prior version, scope and reason. A rollback publishes a new version; it does not erase history. Existing assessments retain the policy version used and can be re-evaluated only through an explicit reassessment event.

### 4.6 Decision evaluation result

Every rule evaluation should return `outcome`, `reason_codes`, `applicable_policy_ids`, `policy_versions`, `evaluated_at`, `input_evidence_refs`, `provisional_flags` and `activation_constraints`. A result generated under provisional configuration must be visibly provisional and must not be presented as a legally validated eligibility/compliance conclusion.

### 4.7 Separation of concerns

Configuration can alter business policy, thresholds, workflow routing, provider selection and institution-specific requirements. It cannot switch off authentication, tenant isolation, least privilege, audit integrity, encryption, legal prohibitions or mandatory residency controls. Those are code-enforced invariants, not tenant preferences.

## 5. Zambian legal and regulatory context requiring expert validation

This assessment considered the following primary instruments as relevant design context. It does not certify current consolidated law, subsidiary instruments, commencement, regulator guidance or application to Symphony's exact role. Zambian counsel and the relevant regulator must validate the current position before live use.

1. **Data Protection Act, 2021 (Act No. 3 of 2021):** relevant to personal-data processing, purpose limitation, minimisation, accuracy, retention, accountability, controller/processor duties, data-subject rights and transfers/storage outside Zambia. Sections 12 and 50–53 and 70–71 are particularly relevant. The Act's text includes a general in-country processing/storage rule and special sensitive-data treatment, with specified exceptions/transfer pathways; do not assume a foreign cloud or AI provider is permitted.
2. **Electronic Communications and Transactions Act, 2021 (Act No. 4 of 2021):** relevant to legal recognition of data messages, writing, electronic signatures, authentication and retained electronic records. A click, scanned signature or transcript is not automatically an advanced electronic signature or a valid corporate/cooperative resolution.
3. **Companies Act, 2017 (Act No. 10 of 2017):** relevant to company legal personality, directors, shareholders, company secretary, resolutions, records, beneficial ownership and authority. Do not map cooperative offices directly onto company authority.
4. **Co-operative Societies Act, Cap. 397:** relevant to registration, by-laws, member/delegate meetings, directors/committee authority and cooperative-specific governance. The actual registered by-laws and amendments matter; a generic platform quorum must not override them.
5. **Lands Act, Cap. 184 and Lands and Deeds Registry Act, Cap. 185 (including amendments):** relevant to land rights, leasehold registration, documents and customary-to-leasehold processes. An uploaded document or community assertion is not, by itself, a legal opinion on rights or authority.
6. **Cyber Security Act, 2025 (Act No. 3 of 2025) and Cyber Crimes Act, 2025 (Act No. 4 of 2025):** these replaced the 2021 cyber-security/cyber-crimes framework and commenced in May 2025. Review security risk, incident response, critical information/infrastructure applicability, access and evidence preservation obligations with counsel. Do not cite the repealed 2021 Act as the current primary framework without checking savings/transitional provisions.
7. **Banking and Financial Services Act, 2017 (Act No. 7 of 2017):** potentially relevant if Symphony, a partner or an associated entity undertakes regulated banking/credit/financial services, intermediates credit, issues guarantees or represents itself as a regulated institution. The actual service model must be analysed before concluding whether licensing/BoZ approval is triggered.

**Important legal design cautions:** (a) five hectares is a programme/business eligibility parameter, not a general statutory minimum for owning or using agricultural land; (b) sole-proprietor business-name registration should not be represented as separate corporate personality; (c) lawful basis for processing is not synonymous with consent; (d) controller/processor roles follow actual purpose and means, not labels in the software; (e) electronic records do not remove the need to satisfy underlying company/cooperative authority requirements; (f) cross-border processing and cloud/AI vendors need specific assessment.

## 6. Remediation priorities

**P0 — Before any real personal data, audio, external disclosure or financial commitment:** PB-03 privacy/residency assessment; PB-01 land evidence sufficiency for any land reliance; PB-04 audio provider; PB-05/06 executed commercial terms; PB-07 guarantee legal authority; PB-08 legal catalogue validation; PB-11 connector authority; security review of tenant isolation and external exchange.

**P1 — Before WP-V5-04/05 acceptance:** remediate OD-08/ADR-V5-007 into orthogonal states; complete evidence custody/assurance; implement legal-form-specific governance and authority; ensure member scopes and revocation are server-side.

**P2 — Before WP-V5-02/03 acceptance:** implement many-to-many geography and land authority; preserve 5ha as configurable; implement source-event/allocation ledger; test overlap and non-contiguous site edge cases.

**P3 — Before WP-V5-07/08 and release:** controlled exchange/package semantics, indicator lineage, integrations, NFR measurement, security/privacy and operational recovery acceptance.

## 7. Required review and approval workflow

For each decision, preserve the original canonical ID and source text. Assign a competent reviewer and accountable approver. Provide the reviewer with: recommendation, alternatives, implementation evidence, policy/configuration values, assumptions, affected requirements/components, tests, legal sources, risk and reversibility. Reviewer disposition is one of `APPROVE`, `APPROVE_WITH_CONDITIONS`, `REJECT`, `REQUEST_MORE_EVIDENCE`, `REPLACE_WITH_ALTERNATIVE`. Record name, qualification, organisation, date, scope, evidence, conditions and approval authority. A developer or AI-generated recommendation is not the approval authority.

If rejected or changed, open a remediation change record linking decision ID → affected policy/config version → schema/API/UI → migration/data correction → test scenarios → release gate. Never overwrite the original assessment or source decision.

## 8. Source artefacts reviewed

- `05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md` (55 canonical IDs; source hash retained in prior tracker).
- `Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.md` and `.yaml`.
- `Implementation/V5/WP-V5-00-IMPLEMENTATION-CLOSEOUT.md`; `WP-V5-01-IMPLEMENTATION-CLOSEOUT.md`.
- `Implementation/V5/ARCHITECTURE_AND_TENANT_FOUNDATION.md`; `IMPLEMENTATION_SEQUENCE.md`; WP cards 00 and 01.
- `PROCESS_AND_CI_IMPLEMENTATION_STATUS.md`; `PHASE2_AI_AGENT_EXECUTION_GUIDE.md`; Phase/WP governance model.
- Source modules in `packages/domain`, `packages/db`, `apps/api`, `apps/workspace`; selected test suites, QA inventories and CI manifests.

## 9. Legal source references

- National Assembly of Zambia, Data Protection Act 2021: https://www.parliament.gov.zm/node/8853 ; ZambiaLII consolidated text: https://zambialii.org/akn/zm/act/2021/3/eng%402021-03-24
- National Assembly of Zambia, Electronic Communications and Transactions Act 2021: https://www.parliament.gov.zm/node/8842 ; ZambiaLII: https://zambialii.org/akn/zm/act/2021/4/eng%402021-03-24
- National Assembly/PACRA, Companies Act 2017: https://pbo.parliament.gov.zm/node/7264 ; https://www.pacra.org.zm/wp-content/uploads/2021/09/CompaniesAct2017.pdf
- Parliament of Zambia, Co-operative Societies Act, Cap. 397: https://www.parliament.gov.zm/sites/default/files/documents/acts/Co-operative%20Societies%20%20Act.pdf
- National Assembly, Lands and Deeds Registry Act: https://pbo.parliament.gov.zm/node/946 ; Lands Act: https://www.parliament.gov.zm/sites/default/files/documents/acts/Lands%20Act.pdf
- ZambiaLII, Cyber Security Act 2025: https://zambialii.org/akn/zm/act/2025/3/eng%402025-04-15 ; Cyber Crimes Act 2025: https://zambialii.org/akn/zm/act/2025/4/eng%402025-04-15

---

## 10. Complete 55-item decision-by-decision remediation register

The tables below preserve the original IDs and source disposition. `Implementation finding` describes the reviewed code/docs/tests and is not a claim of formal acceptance. `Gap / limitation` is what remains incomplete or contradictory to the expert recommendation. `Interim recommendation` is a provisional development direction only. `Expert review` identifies the discipline required; a named reviewer and authority must still be assigned.


### Architecture decision (13)


#### ADR-V5-001 — Tenant-local person and enterprise identity

**Source disposition:** Avoid global cross-tenant identity references; distinguish natural person, business profile, legal entity and tenant.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** PersonIdentity, MemberOperatingProfile, LegalEnterpriseProfile, PersonEnterpriseRelationship and enrollment/identity workflow code; tenant-scoped identity records and tenant-isolation tests exist.  
**Gap / contradiction / limitation:** The design is not yet proven end-to-end for all legal forms, registrations and all cross-tenant relationship attack paths. WP-V5-01 formal exit remains pending.  
**Interim expert recommendation (PROVISIONAL):** Maintain tenant-local person, business profile, legal person and tenant as distinct concepts. Store identifiers as typed, issuer-scoped evidence/attributes; prohibit global person matching and cross-tenant foreign keys. Use relationship assertions with authority source, purpose and effective dates.  
**Expert review required:** Zambian corporate/cooperative lawyer; privacy specialist; security architect.  
**Zambian legal/regulatory context:** Data Protection Act 2021 (Act 3), Companies Act 2017 (Act 10), Co-operative Societies Act Cap 397; PACRA practice.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-002 — Project geography is many-to-many

**Source disposition:** A cooperative project spans multiple non-contiguous member farms; one site may support multiple projects. No single anchor.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** Architecture and WP card define many-to-many geography; WP-V5-00 closeout explicitly hands Site/Area and land eligibility to WP-V5-02.  
**Gap / contradiction / limitation:** No WP-V5-02 implementation/exit evidence is supplied. Do not infer geography from identity/project-assignment support scenarios.  
**Interim expert recommendation (PROVISIONAL):** Use many-to-many ProjectSite and ProjectSiteArea associations with effective dates, site/area geometry references and explicit use authority. Support non-contiguous projects and multi-project sites. Never force one anchor site.  
**Expert review required:** Agricultural operations specialist; GIS/land surveyor; land lawyer.  
**Zambian legal/regulatory context:** Lands Act Cap 184; Lands and Deeds Registry Act Cap 185; customary tenure instruments.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-003 — Activity context is project-owned or shared-allocation-rooted

**Source disposition:** Support both normal project activities and one source event allocated across projects without duplication.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-03`.  
**Evidence observed:** WP sequence assigns activity attribution and shared allocation to WP-V5-03.  
**Gap / contradiction / limitation:** No source-event/allocation implementation or reconciliation evidence in current WP00/01 closeouts.  
**Interim expert recommendation (PROVISIONAL):** Use immutable source events plus versioned allocation instructions and allocation lines. Keep raw quantity/cost once; derive project totals from approved allocations. Enforce conservation/reconciliation and correction events, not destructive edits.  
**Expert review required:** Agricultural accountant; financial auditor; domain architect.  
**Zambian legal/regulatory context:** Companies Act accounting-record obligations where companies are involved; applicable cooperative by-laws and accounting standards.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-004 — Tenant-local Site representation across tenants

**Source disposition:** Same physical location may be used by different enterprises; each tenant owns its own Site/Area record and land-use evidence.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / FOUNDATION ONLY** — owner WP: `WP-V5-00 / WP-V5-02`.  
**Evidence observed:** Tenant invariants and command boundary in WP-V5-00; tenant-local identity foundation in WP-V5-01.  
**Gap / contradiction / limitation:** Tenant-local Site/Area schema, geometry, overlap checks and authority evidence are future WP-V5-02 scope, not established by generic tenant isolation.  
**Interim expert recommendation (PROVISIONAL):** Keep site/area records tenant-local. Use no cross-tenant mutable location record. Any cross-tenant overlap check must be a separately approved privacy-preserving service with purpose limitation, minimal output and threat model.  
**Expert review required:** Privacy architect; GIS specialist; security architect.  
**Zambian legal/regulatory context:** Data Protection Act 2021 principles, security and cross-border provisions.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-005 — Source-generated projections are allowed under C4

**Source disposition:** Source tenant executes predefined report under restricted service identity; recipient receives only derived output.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** WP-V5-01 accepted supporting projection/workspace scenarios; API workspace context and privacy serialization exist.  
**Gap / contradiction / limitation:** No proof yet of source-side allow-listed report execution under a constrained service identity with full purpose, lawful basis, output minimisation and recipient authorisation.  
**Interim expert recommendation (PROVISIONAL):** Source tenant runs a predefined allow-listed report using a constrained service identity. Bind every request to purpose, recipient, lawful authority, field/aggregation allow-list, expiry and audit event. Deny arbitrary query execution.  
**Expert review required:** Privacy lawyer; security architect; data governance lead.  
**Zambian legal/regulatory context:** Data Protection Act 2021 ss.12, 50–53 and 70–71; contracts/mandates.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-006 — Snapshot packages are optional recipient-owned copies

**Source disposition:** Same report definitions can generate projections or packages; revocation cannot erase already issued recipient copies.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** Workspace/projection support scenarios and data exchange foundations are present.  
**Gap / contradiction / limitation:** Recipient-owned immutable package import, copy provenance, expiry, correction and realistic revocation/cache semantics remain future WP-V5-07 scope.  
**Interim expert recommendation (PROVISIONAL):** Support projection and recipient-owned snapshot package as delivery modes over one disclosure definition. Preserve package hash, schema, source version, recipient, purpose, issue time and corrections. Revocation stops future access; never claim deletion of issued recipient copies.  
**Expert review required:** Privacy specialist; records manager; security architect.  
**Zambian legal/regulatory context:** Data Protection Act 2021 accountability, retention and disclosure requirements; ECT Act 2021.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-007 — Evidence assurance dimensions are separate

**Source disposition:** Self-attestation, cooperative internal verification and independent verification have different authority/provenance.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED; MODEL INCOMPLETE** — owner WP: `Phase 1 / WP-V5-04`.  
**Evidence observed:** MemberClaim distinguishes self_attested and cooperative_internal_verified, provenance, verifiedBy/At and a state including asserted/pending_review/verified/disputed/rejected.  
**Gap / contradiction / limitation:** It does not implement the required orthogonal submission lifecycle, assurance level, challenge/dispute lifecycle, independent verification authority/mandate/scope, or complete evidence custody. This is a material OD-08 gap.  
**Interim expert recommendation (PROVISIONAL):** Separate submission lifecycle, assurance level, challenge case and validity. Independent assurance requires verified mandate, scope, independence/conflict declaration, method, evidence references and signed outcome. Never let a status label itself confer legal authority.  
**Expert review required:** Audit/assurance expert; cooperative governance specialist; evidence law practitioner.  
**Zambian legal/regulatory context:** Co-operative Societies Act Cap 397/by-laws; Companies Act 2017 where company evidence; ECT Act 2021 for electronic records/signatures.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-008 — Company governance is legal-form-specific

**Source disposition:** Common workflow mechanics do not transfer cooperative authority semantics to companies.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01 / WP-V5-05`.  
**Evidence observed:** WP-V5-01 defines legal-form values and separate legal-person treatment; legal enterprise profile carries representatives and governanceProfile.  
**Gap / contradiction / limitation:** A generic governanceProfile is not a complete cooperative/company-specific authority model. Company directors, secretary, shareholder resolutions, delegation and signing mandates are WP-V5-05 scope.  
**Interim expert recommendation (PROVISIONAL):** Share workflow engine only. Load legal-form-specific authority profiles and instruments. Cooperative member/general meeting/board rules must not be reused as company shareholder/director authority. Validate by-laws/articles and delegated mandates.  
**Expert review required:** Zambian company and cooperative lawyers; company secretary.  
**Zambian legal/regulatory context:** Companies Act 2017; Co-operative Societies Act Cap 397 and each society by-laws.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-009 — Audio processing is server-side only

**Source disposition:** Offline capture is allowed; processing starts after upload; original is preserved; human approval is required.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** DEC-V5-009 and WP-V5-05 define offline capture/server-side processing/human approval direction.  
**Gap / contradiction / limitation:** No server-side audio job/provider lifecycle or preservation/review implementation evidenced in WP00/01.  
**Interim expert recommendation (PROVISIONAL):** Preserve original audio and metadata; capture offline; upload securely; create provider job only after policy checks; store provider/version/language/region and derived transcript versions; human review and authorised approval before decisions take effect.  
**Expert review required:** Privacy lawyer; cybersecurity architect; language technology expert.  
**Zambian legal/regulatory context:** Data Protection Act 2021; Cyber Security Act 2025; Cyber Crimes Act 2025; ECT Act 2021.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-010 — No legacy project compatibility layer

**Source disposition:** V5 project/site/activity schema and data are absent in supplied Phase 1 baseline; build the target model directly.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **ARCHITECTURAL DIRECTION RECORDED; PARTIAL FOUNDATION** — owner WP: `WP-V5-00`.  
**Evidence observed:** V5 target architecture and source tree are greenfield relative to missing Phase 1 project/site/activity schema; WP-V5-00 establishes shared kernel.  
**Gap / contradiction / limitation:** No proof that all target project/site/activity schema is already present. Actual target domain belongs WP-V5-02/03.  
**Interim expert recommendation (PROVISIONAL):** Build the V5 target schema directly, but keep migrations forward-only and preserve Phase 1 identity/privacy/tenant invariants. Do not invent compatibility tables for project/site/activity structures absent from the Phase 1 baseline.  
**Expert review required:** Solution architect; database architect.  
**Zambian legal/regulatory context:** No direct statutory rule; records/data protection obligations remain relevant.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-011 — Indicator aggregation uses imported packages

**Source disposition:** Aggregator operates on recipient-owned copies, not direct source-tenant reads.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-07`.  
**Evidence observed:** WP-V5-07 owns controlled exchange, recipient packages and indicator aggregation.  
**Gap / contradiction / limitation:** No recipient-owned package aggregation lineage in current WP00/01 scope.  
**Interim expert recommendation (PROVISIONAL):** Aggregate only from recipient-owned, validated imports. Require schema/version compatibility, origin tenant, purpose, source timestamp, transformation lineage, suppression rules and reproducible aggregation.  
**Expert review required:** Data architect; statistician; privacy specialist.  
**Zambian legal/regulatory context:** Data Protection Act 2021 purpose limitation, minimisation, accuracy and security.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-012 — NFR numeric targets require approval

**Source disposition:** Do not turn proposed thresholds into release gates without approved workload, measurement and values.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY SPECIFIED; NOT ACCEPTANCE-APPROVED** — owner WP: `WP-V5-08`.  
**Evidence observed:** NFR acceptance schedule and NFR governance documents exist; WP-V5-00/01 do not claim production NFR approval.  
**Gap / contradiction / limitation:** Numeric thresholds, workload model, test environment and release gates remain unapproved. Do not report targets as achieved.  
**Interim expert recommendation (PROVISIONAL):** Define measurement protocols and workload profiles now; keep numeric targets pending measured baselines and accountable acceptance. Distinguish SLO, SLA, operational target and release gate.  
**Expert review required:** SRE; performance engineer; security architect; product owner.  
**Zambian legal/regulatory context:** Cyber Security Act 2025 risk/resilience context; contractual service levels.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### ADR-V5-013 — Project-initiation eligibility uses the creator's contiguous qualifying core site

**Source disposition:** Default 5 ha; creator owns/legally controls one contiguous core site; non-contiguous parcels and activity hubs excluded; leased parcels count only when controlled and contiguous; overlapping area counted once; same site may support multiple projects with separate authority records.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **CONFIGURATION DIRECTION RECORDED; IMPLEMENTATION NOT STARTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** WP-V5-00 closeout explicitly keeps the 5 ha contiguous-core-site rule out of the shared kernel and says WP-V5-02 policy configuration will own it.  
**Gap / contradiction / limitation:** No implementation in WP00/01; PB-01 evidence sufficiency is separate. A default threshold is not a statutory land eligibility requirement.  
**Interim expert recommendation (PROVISIONAL):** Keep the five-hectare threshold as versioned provisional programme policy, never a legal constant. Eligibility calculation must expose area source, overlap treatment, contiguous geometry, control period and evidence confidence. Separate eligibility from legal sufficiency.  
**Expert review required:** Owner/programme policy authority; land lawyer; GIS surveyor; agricultural specialist.  
**Zambian legal/regulatory context:** Lands Act Cap 184; Lands and Deeds Registry Act Cap 185; customary tenure procedures. No general statutory five-hectare rule identified.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


### Implementation dependency (8)


#### DEP-01 — Tenant-local person, legal-form and enterprise identity

**Source disposition:** Prevent person/entity conflation and cross-tenant identity leakage.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Tenant-local person and enterprise identity model, membership enrollment, legal-form profile and isolation tests.  
**Gap / contradiction / limitation:** Need complete legal-form coverage, external identifier validation, and reviewer evidence against dependency acceptance.  
**Interim expert recommendation (PROVISIONAL):** Complete tenant-local identity and legal-form profile acceptance with negative cross-tenant tests, issuer-specific identifier validation and authority-source provenance.  
**Expert review required:** Privacy/security architect; corporate/cooperative lawyer.  
**Zambian legal/regulatory context:** Data Protection Act; Companies Act; Co-operative Societies Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-02 — Many-to-many project geography and land-use authority

**Source disposition:** Support multi-farm cooperative projects, multiple projects per site and leased areas.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** Specified in WP card and architecture.  
**Gap / contradiction / limitation:** No ProjectSite/ProjectSiteArea and land-authority implementation in WP00/01.  
**Interim expert recommendation (PROVISIONAL):** Implement full many-to-many geography, tenant-local sites, land-use authority records, area overlap handling and effective dates.  
**Expert review required:** GIS/land specialist; agricultural programme lead.  
**Zambian legal/regulatory context:** Lands Act; Lands and Deeds Registry Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-03 — Activity, participant, location and shared-allocation attribution

**Source disposition:** Avoid duplicate or misallocated activity, cost, output, input and asset records.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-03`.  
**Evidence observed:** Specified and assigned in WP sequence.  
**Gap / contradiction / limitation:** No unique source event, allocation lines, approval/reconciliation and derived totals evidenced.  
**Interim expert recommendation (PROVISIONAL):** Implement source-event uniqueness, project allocations, participant/location attribution, immutable revisions and conservation tests.  
**Expert review required:** Accountant; auditor; agricultural operations specialist.  
**Zambian legal/regulatory context:** Relevant accounting and cooperative governance requirements.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-04 — Versioned contribution scope

**Source disposition:** Govern member/participant actions at activity, record, operation, location and time scope.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `Phase 1 / WP-V5-03`.  
**Evidence observed:** Phase 1 policy engine includes dated capacity and TA scope grants/revocations; project membership/assignment support exists.  
**Gap / contradiction / limitation:** Not yet the full activity/record/operation/location/time scope envelope with immutable versions, offline sync re-authorisation and tested immediate revocation.  
**Interim expert recommendation (PROVISIONAL):** Expand permissions into versioned envelopes by actor, tenant, project, activity, record, operation, site/area, time and purpose. Re-check server-side at execution and sync; revoke promptly.  
**Expert review required:** Security architect; cooperative governance specialist.  
**Zambian legal/regulatory context:** Data Protection Act security/accountability; cooperative by-laws and mandate instruments.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-05 — Evidence acquisition, assurance and custody

**Source disposition:** Preserve evidentiary value and distinguish internal from independent verification.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `Phase 1 / WP-V5-04`.  
**Evidence observed:** Evidence version test builders, evidence standing presenters, consent/privacy and retention primitives exist.  
**Gap / contradiction / limitation:** Evidence acquisition/custody, tamper-evident history, independent assurance, correction/dispute and export lifecycle are not complete.  
**Interim expert recommendation (PROVISIONAL):** Implement evidence acquisition/custody events, content hashes, original preservation, assurance authority, challenge/correction and export lineage.  
**Expert review required:** Forensic/evidence specialist; auditor; records manager.  
**Zambian legal/regulatory context:** ECT Act 2021 electronic records/signatures; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-06 — Source-generated projection and exchange

**Source disposition:** Permit institutional/provider collaboration without direct external tenant access.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** Workspace context, masking serializers, project observations and supporting projection scenarios exist.  
**Gap / contradiction / limitation:** Does not yet establish source-side query isolation, recipient packages, revocation, import and return-finding workflow.  
**Interim expert recommendation (PROVISIONAL):** Complete source-side projection, recipient-owned package, return submission and revocation semantics; prohibit recipient access to source tenant principal/database.  
**Expert review required:** Privacy/security architect; institutional data governance.  
**Zambian legal/regulatory context:** Data Protection Act; contracts and lawful authority.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-07 — Legal-form governance and authority

**Source disposition:** Avoid applying cooperative authority rules to companies or other entities.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01 / WP-V5-05`.  
**Evidence observed:** LegalForm enum, registrar mapping, legal-person distinction and representative authority source are present.  
**Gap / contradiction / limitation:** Legal-form governance profiles and authority-specific negative tests remain future WP-V5-05.  
**Interim expert recommendation (PROVISIONAL):** Implement legal-form-specific authority profiles and tests proving cross-form authority denial.  
**Expert review required:** Corporate/cooperative lawyer; company secretary.  
**Zambian legal/regulatory context:** Companies Act 2017; Co-operative Societies Act Cap 397.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### DEP-08 — Server-side audio processing

**Source disposition:** Preserve original audio and control processing/privacy.  
**Formal status preserved:** `OPEN` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** Design direction only.  
**Gap / contradiction / limitation:** No audio processing implementation evidenced.  
**Interim expert recommendation (PROVISIONAL):** Implement audio processing only after data-mode, residency, processor and retention checks; provider adapter and mandatory human approval.  
**Expert review required:** Privacy/cybersecurity and language specialists.  
**Zambian legal/regulatory context:** Data Protection Act; Cyber Security Act 2025; Cyber Crimes Act 2025.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


### Owner direction / governance decision (11)


#### DEC-V5-009 — Capture may occur offline; all transcription, translation and decision extraction are server-side after upload. Preserve original audio and require human review/approval before formal effect.

**Source disposition:** Provider, hosting/residency, accuracy and code-switching mitigation remain external/configuration gates.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** Architecture direction and WP ownership recorded.  
**Gap / contradiction / limitation:** Provider, hosting, retention, accuracy, dialect/code-switching and human approval workflow are not evidenced as implemented.  
**Interim expert recommendation (PROVISIONAL):** Treat audio capture, processing, transcript, translation and decision extraction as separate states. Nyanja/Chewa are input profiles only; require source-preserving transcript alignment, human correction and recorded authorised adoption.  
**Expert review required:** Privacy/cybersecurity specialist; language expert; records manager.  
**Zambian legal/regulatory context:** Data Protection Act 2021; Cyber Security Act 2025; ECT Act 2021.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-01 — Person identity is distinct from business/enterprise profile and legal form. NRC/passport identifies a natural person; PACRA company/business-name records identify the applicable registered profile; other organisations use the competent registrar/constituting evidence. A separate Symphony tenant is a security boundary, not proof of separate legal personality.

**Source disposition:** Validate legal-form/registration rules against current Zambian law before enforcement. Keep identity records tenant-local and do not create cross-tenant person foreign keys or global identity matching.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Person/enterprise/tenant concepts and tenant-local relationship model implemented.  
**Gap / contradiction / limitation:** PACRA/registrar mappings are currently fixed in code for some forms; should be sourced from effective-dated jurisdiction configuration and legally reviewed. No global matching is correct.  
**Interim expert recommendation (PROVISIONAL):** Keep tenant-local identity model; move registrar names, identifier types, documentary requirements and legal-person classification to effective-dated jurisdiction/legal-form profiles with source citations and legal approval.  
**Expert review required:** Zambian corporate/cooperative lawyer; PACRA/legal-form specialist.  
**Zambian legal/regulatory context:** Companies Act 2017; Co-operative Societies Act Cap 397; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-02 — NABII, DFI/lender, VVB/verifier, TA provider, buyer, sponsor and union TA receive reports/projections generated by the source tenant’s own authorised reporting service. They do not access the cooperative’s platform, source database or raw source records. They return recommendations/findings through controlled submissions/workflows.

**Source disposition:** Implement source-side reporting service, recipient portal and return-submission workflow; validate each disclosure purpose, authority and lawful basis.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** Recipient/workspace context and project observation routes exist.  
**Gap / contradiction / limitation:** Source-tenant report execution, external recipient portal and structured return-submission are not shown as complete.  
**Interim expert recommendation (PROVISIONAL):** Implement source-controlled reporting and recipient portal, plus structured return findings. Each disclosure requires a documented purpose, lawful basis/authority, recipient, field allow-list and expiry.  
**Expert review required:** Privacy lawyer; institutional data governance lead.  
**Zambian legal/regulatory context:** Data Protection Act 2021.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-03 — A projection and a snapshot package are two delivery modes of a source-generated, authorised disclosure. A live/on-demand projection does not violate C4 if the source tenant executes a predefined allow-listed query under its own scoped service identity and returns only derived output; the recipient has no source-tenant principal or query path. Packages remain an option and are imported as recipient-owned copies.

**Source disposition:** Implement revocation, cache invalidation, freshness, provenance and recipient-copy semantics. Never claim an issued copy can be unilaterally recalled.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** Projection-oriented workspace and privacy serialization foundations.  
**Gap / contradiction / limitation:** Full revocation/freshness/provenance/copy semantics remain unproven.  
**Interim expert recommendation (PROVISIONAL):** Use one disclosure definition for projection/package. Version policy and output, record freshness, revocation, cache invalidation and recipient copy. Revocation cannot erase recipient-owned copies.  
**Expert review required:** Security/privacy specialist; records manager.  
**Zambian legal/regulatory context:** Data Protection Act; ECT Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-04 — Within one tenant, multiple projects may reference the same tenant-local Site row. Across tenants, the same real-world place is represented by separate tenant-owned Site records; no foreign key or shared mutable Site row crosses tenant boundaries. A lease of part of a farm to another enterprise is supported through the lessee's tenant-local site/area record and lease evidence.

**Source disposition:** Implement tenant-local geometry and authority checks. Cross-tenant overlap detection requires a separately approved privacy-preserving service and is not assumed.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **FOUNDATION ONLY** — owner WP: `WP-V5-00 / WP-V5-02`.  
**Evidence observed:** Tenant isolation foundation implemented.  
**Gap / contradiction / limitation:** No Site/Area geometry or overlap implementation; cross-tenant overlap detection must remain separately privacy-approved.  
**Interim expert recommendation (PROVISIONAL):** Implement tenant-local geometry and authority records. Cross-tenant overlap service is opt-in, separately approved and must not expose identities or exact geometry to another tenant.  
**Expert review required:** GIS specialist; privacy architect.  
**Zambian legal/regulatory context:** Data Protection Act; Lands Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-05 — The project-creating entity must own or legally control one contiguous qualifying core site meeting the default 5 ha minimum; non-contiguous activity hubs are excluded from eligibility area; threshold remains policy-configurable.

**Source disposition:** Owner decision resolved 13 December 2026. Implement creator-based, single-contiguous-site assessment; legal sufficiency of evidence types remains under PB-01.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OWNER DIRECTION RECORDED; NOT IMPLEMENTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** Owner direction dated 13 Dec 2026; WP-V5-00 explicitly leaves threshold configurable and outside shared kernel.  
**Gap / contradiction / limitation:** Five hectares is not law. The decision is not expert-approved; land-use evidence legal sufficiency remains PB-01.  
**Interim expert recommendation (PROVISIONAL):** Preserve owner direction but mark threshold provisional. Store numeric value, unit, contiguity, aggregation and exception policy in versioned programme config. Require expert/legal validation of qualifying land-control evidence before activation.  
**Expert review required:** Land lawyer; agricultural policy expert; programme owner.  
**Zambian legal/regulatory context:** Lands Act; Lands and Deeds Registry Act; no statutory 5ha rule identified.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-06 — Ordinary activities have one project context. Shared activities/resources/costs/outputs that support multiple projects are represented through an explicit shared-allocation record with project allocation lines. Both patterns are required concurrently.

**Source disposition:** Implement source-event uniqueness, allocation basis, effective period, approval and reconciliation.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-03`.  
**Evidence observed:** Design specifies source-event and allocation mechanics.  
**Gap / contradiction / limitation:** No source-event identity, allocation ledger or reconciliation implementation.  
**Interim expert recommendation (PROVISIONAL):** Implement shared-event root and allocation ledger with approved allocation basis, time range, evidence, approver, rounding policy and reconciliation.  
**Expert review required:** Agricultural accountant; auditor.  
**Zambian legal/regulatory context:** Applicable accounting standards and cooperative by-laws.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-07 — The many-to-many project/site/area/member/activity model applies in the pilot; there is no one-site-per-project pilot restriction.

**Source disposition:** Pilot operations must capture all relevant sites, member assignments and activity locations.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-02 / WP-V5-03`.  
**Evidence observed:** Pilot design requires full geography/assignment/activity model.  
**Gap / contradiction / limitation:** No pilot geography or multi-site implementation in current WP00/01.  
**Interim expert recommendation (PROVISIONAL):** Pilot must use production-target cardinality, not a pilot-only simplified model. Ensure every relevant site, member assignment and activity location is captured.  
**Expert review required:** Field operations lead; agricultural specialist.  
**Zambian legal/regulatory context:** Land and cooperative legal evidence requirements.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-08 — Member submission is self-attestation; cooperative field-office verification is internal cooperative verification; external verification is independent only where mandate, scope and independence are recorded.

**Source disposition:** Implement separate lifecycle, assurance and challenge states with full evidence provenance.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED; IMPORTANT GAP** — owner WP: `Phase 1 / WP-V5-04`.  
**Evidence observed:** MemberClaim has assurance and a single workflow state; self-attestation and internal verification are distinguishable.  
**Gap / contradiction / limitation:** States are not orthogonal. `verified` conflates lifecycle and assurance; independent assurance is absent; challenge is only a state/disputeReason, not a distinct challenge case lifecycle. Must remediate before claiming OD-08 complete.  
**Interim expert recommendation (PROVISIONAL):** Replace the single MemberClaim.state semantics with orthogonal dimensions: submission_status, assurance_level, challenge_status and validity_status. Keep transitions event-sourced; independent assurance requires mandate/scope/independence evidence.  
**Expert review required:** Assurance/audit specialist; cooperative governance lawyer; evidence specialist.  
**Zambian legal/regulatory context:** Co-operative Societies Act/by-laws; Companies Act where relevant; ECT Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-09 — Each tenant exports an indicator package; aggregation is performed on imported recipient-owned copies.

**Source disposition:** Define indicator package schema, version, provenance, import integrity and aggregation lineage in downstream specifications.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-07`.  
**Evidence observed:** Indicator package and recipient-owned aggregation specified.  
**Gap / contradiction / limitation:** Schema, versioned indicator definitions, lineage, import integrity and aggregation calculations not evidenced.  
**Interim expert recommendation (PROVISIONAL):** Define package schema and indicator dictionary; import to recipient tenant with integrity checks, source version, aggregation lineage, suppression and reproducibility.  
**Expert review required:** Statistician; data architect; privacy specialist.  
**Zambian legal/regulatory context:** Data Protection Act purpose limitation/minimisation/security.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### OD-10 — The v2.0 PRS retains and uses the FR-GEO, FR-ACT, FR-SCP, FR-EVD, FR-TEN, FR-XCH, FR-GVC and FR-TA requirement identifiers in the reconciled requirement catalogue.

**Source disposition:** Keep these IDs consistent across the PRS, SDD and Master Traceability Matrix; regenerate downstream artefacts from the approved core documents after sign-off.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **TRACEABILITY TOOLING PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-00 / CI process`.  
**Evidence observed:** Traceability matrix, inventory, decision import/coverage manifest, history and scope reconciliation tooling exist.  
**Gap / contradiction / limitation:** Canonical requirement identifiers still need an approved source baseline; generated artefacts and source hashes must be regenerated after approval.  
**Interim expert recommendation (PROVISIONAL):** Maintain canonical requirement IDs and generated traceability from controlled sources. A decision registry generator must preserve source ID, revision and history; prevent stale tracker imports.  
**Expert review required:** Configuration/requirements manager; QA lead.  
**Zambian legal/regulatory context:** No specific statute; records governance and auditability.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


### Policy, legal, commercial or release blocker (11)


#### PB-01 — Acceptable site/plot tenure and land-use authority evidence for titled, customary, leased, licensed and consent-based use.

**Source disposition:** Model configurable authority types and synthetic evidence; do not claim legal sufficiency.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / LIVE BLOCKER** — owner WP: `WP-V5-02`.  
**Evidence observed:** No live land authority evidence implementation yet.  
**Gap / contradiction / limitation:** Must legally validate evidence for statutory title, customary rights/consent, lease, licence and delegated authority. Never infer legal title from uploaded file.  
**Interim expert recommendation (PROVISIONAL):** Model evidence classes but do not declare legal sufficiency. Require instrument issuer, parties, parcel identity, rights granted, term, conditions, consent chain and independent verification. Legal reviewer approves applicability by tenure type.  
**Expert review required:** Zambian land lawyer; Lands Commissioner/qualified land professional as appropriate.  
**Zambian legal/regulatory context:** Lands Act Cap 184; Lands and Deeds Registry Act Cap 185; customary tenure conversion rules.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-02 — **PB-02 — CLOSED.** Project initiation eligibility is measured against the project-creating entity/profile and one contiguous qualifying core site, with a default configurable 5 ha threshold. Non-contiguous parcels and activity hubs do not aggregate into eligibility area. Legal sufficiency of land-use evidence remains separately open under PB-01.

**Source disposition:** **PB-02 — CLOSED.** Project initiation eligibility is measured against the project-creating entity/profile and one contiguous qualifying core site, with a default configurable 5 ha threshold. Non-contiguous parcels and activity hubs do not aggregate into eligibility area. Legal sufficiency of land-use evidence remains separately open under PB-01.  
**Formal status preserved:** `CLOSED` (source tracker value: `CLOSED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **CLOSED AS OWNER POLICY; NOT IMPLEMENTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** Closed in canonical register; default 5ha/contiguous core site design recorded.  
**Gap / contradiction / limitation:** Closure is an owner product direction, not expert or statutory approval; implementation remains future WP-V5-02. Do not reopen without change control; PB-01 still open.  
**Interim expert recommendation (PROVISIONAL):** Retain CLOSED as owner policy disposition only. Keep 5ha in config and not in kernel. Implement in WP02 only after PB01 evidence categories are approved for relevant use.  
**Expert review required:** Product owner; land lawyer; programme policy authority.  
**Zambian legal/regulatory context:** No statutory 5ha threshold identified; Lands Act and land registration law govern land rights, not this programme metric.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-03 — Data-protection roles, lawful bases, consent notices, retention, data-subject rights and cross-border processing.

**Source disposition:** Build policy hooks and use synthetic data.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / LIVE DATA BLOCKER** — owner WP: `Phase 1 privacy foundation / WP-V5-08`.  
**Evidence observed:** Consent, retention, privacy and data-mode primitives exist in Phase 1; data-protection controls are not merely absent.  
**Gap / contradiction / limitation:** No demonstrated complete controller/processor map, lawful-basis assessment, DPIA where required, registration/licensing determination, data-subject rights, retention schedule, transfer assessment or live hosting approval.  
**Interim expert recommendation (PROVISIONAL):** Complete a data protection impact and role assessment before live personal data: controller/processor roles, lawful bases, notices, rights, registration obligations, processor contracts, security, retention and transfer/residency. Consent is not the universal basis.  
**Expert review required:** Zambian privacy lawyer; Data Protection Commissioner guidance; security lead.  
**Zambian legal/regulatory context:** Data Protection Act 2021, especially ss.12, 50–53, 70–71; applicable regulations/orders.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-04 — Audio provider, hosting/residency, accuracy, cost and Nyanja/Chewa performance.

**Source disposition:** Build server-side provider-neutral job adapter and simulated responses.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / LIVE AUDIO BLOCKER** — owner WP: `WP-V5-05`.  
**Evidence observed:** Provider-neutral architecture is specified only.  
**Gap / contradiction / limitation:** No approved processor, hosting/residency assessment, DPA, accuracy benchmark or Nyanja/Chewa code-switching acceptance.  
**Interim expert recommendation (PROVISIONAL):** Do not activate audio provider until processing location, processor terms, onward processing, data retention, security, accuracy and language quality are independently tested and approved.  
**Expert review required:** Privacy lawyer; security architect; language expert.  
**Zambian legal/regulatory context:** Data Protection Act; Cyber Security Act 2025; Cyber Crimes Act 2025.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-05 — Mucha/Chance for Change written and executed buyer terms, quality schedule, exclusivity, volumes, payment and dispute process.

**Source disposition:** Model indicative/pending/contracted states; do not treat supplied templates or user-stated prices as executed contracts.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / COMMERCIAL BLOCKER** — owner WP: `WP-V5-06`.  
**Evidence observed:** Agreement lifecycle is specified as future capability.  
**Gap / contradiction / limitation:** No executed buyer agreement/terms evidenced. Templates, verbal interest or indicative prices do not authorise supply or revenue claims.  
**Interim expert recommendation (PROVISIONAL):** Treat all buyer terms as indicative until verified and executed by authorised parties. Capture price/quality/volume/delivery/payment/termination/dispute terms and authority evidence.  
**Expert review required:** Commercial lawyer; agricultural market/offtake specialist.  
**Zambian legal/regulatory context:** Contract law; Companies Act authority/records; cooperative by-laws.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-06 — Kawaida supplier/financing identity, catalogue, rates, deposit, fees, tenor, security, installation and warranty.

**Source disposition:** Use configurable supplier/financier profiles and simulated offers.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / COMMERCIAL/FINANCIAL BLOCKER** — owner WP: `WP-V5-06`.  
**Evidence observed:** Supplier/financier profiles and simulated offers are planned.  
**Gap / contradiction / limitation:** No verified Kawaida mandate, executed supplier terms, actual price/fees, credit terms, security, warranties or installation commitment evidenced.  
**Interim expert recommendation (PROVISIONAL):** Treat supplier and financing offer separately. Verify supplier identity, agency/mandate, catalogue, quotation, finance provider, effective rate/APR or total cost, fees, collateral, tenor, warranties, installation and service obligations.  
**Expert review required:** Commercial lawyer; financial services specialist; procurement expert.  
**Zambian legal/regulatory context:** Banking and Financial Services Act 2017 where regulated credit activity; Companies Act; consumer/competition rules as applicable.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-07 — Cooperative guarantee instrument, mandate, liability and default/cure treatment.

**Source disposition:** Develop complete workflow using simulated instruments and authority inputs.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / LEGAL/FINANCIAL BLOCKER** — owner WP: `WP-V5-07`.  
**Evidence observed:** Guarantee instrument workflow is planned.  
**Gap / contradiction / limitation:** No legally valid guarantee instrument/mandate/liability/claims model approved; simulated workflow only.  
**Interim expert recommendation (PROVISIONAL):** No live guarantee representation until instrument issuer, authority, beneficiary, exposure, cap, conditions, claim triggers, cure, recovery, recourse and enforceability are legally reviewed.  
**Expert review required:** Banking/financial services lawyer; credit risk specialist; cooperative lawyer.  
**Zambian legal/regulatory context:** Banking and Financial Services Act 2017; Companies Act/Co-operative Societies Act; guarantee contract law.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-08 — Zambian legal requirements by entity form, NGO/association registration, beneficial ownership, tax and statutory obligations.

**Source disposition:** Maintain source-linked configurable requirement catalogue with legal-validation status.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / LEGAL BLOCKER** — owner WP: `WP-V5-06`.  
**Evidence observed:** Legal-source seed/catalogue exists; requirements engine specified.  
**Gap / contradiction / limitation:** Seed sources do not prove completeness/currentness or applicability. Need effective-dated legal register by legal form, activity, transaction and jurisdiction with counsel sign-off.  
**Interim expert recommendation (PROVISIONAL):** Create source-linked, effective-dated legal requirement catalogue with jurisdiction, entity form, activity, transaction and evidence. Every rule needs citation, applicability rationale, reviewer, review date and status; do not represent catalogue presence as legal advice.  
**Expert review required:** Zambian regulatory counsel; tax specialist; cooperative/company specialists.  
**Zambian legal/regulatory context:** Companies Act 2017; Co-operative Societies Act Cap 397; Data Protection Act; Lands Act; tax statutes and current subsidiary legislation.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-09 — Commercial sustainability, pricing, payer, licensing, fees and revenue units.

**Source disposition:** Keep as business-model blocker; do not introduce unapproved billing/subscription functionality.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / COMMERCIAL BLOCKER** — owner WP: `Business / WP-V5-06`.  
**Evidence observed:** No live billing/subscription capability should be inferred.  
**Gap / contradiction / limitation:** No validated payer, price, unit economics, licensing/tax assessment or executed contract.  
**Interim expert recommendation (PROVISIONAL):** Validate payer, procurement route, pricing unit, licensing, tax and unit economics with buyers before billing. Keep monetisation modules dormant/configurable.  
**Expert review required:** Commercial strategist; accountant/tax adviser; procurement counsel.  
**Zambian legal/regulatory context:** Tax laws and licensing requirements depend on actual service/transaction.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-10 — Numerical NFR thresholds: availability, performance, scale, offline, backup, RPO/RTO and recovery.

**Source disposition:** Specify measurement procedures; numeric values remain unapproved and must not be treated as pass thresholds.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / RELEASE BLOCKER** — owner WP: `WP-V5-08`.  
**Evidence observed:** NFR schedule and measurement approach exist.  
**Gap / contradiction / limitation:** No approved thresholds or representative production workload/operability evidence.  
**Interim expert recommendation (PROVISIONAL):** Measure workload and agree targets by deployment tier; test recovery, offline sync, backup restore, security, performance and availability. Record target vs measured result separately.  
**Expert review required:** SRE; security assessor; product owner.  
**Zambian legal/regulatory context:** Cyber Security Act 2025 risk management context; contractual obligations.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### PB-11 — PACRA, ZRA, banking/mobile-money and other external API availability/terms.

**Source disposition:** Use assisted verification and controlled imports until integration is approved.  
**Formal status preserved:** `RELEASE_BLOCKED` (source tracker value: `OPEN_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **OPEN / INTEGRATION BLOCKER** — owner WP: `WP-V5-07`.  
**Evidence observed:** Assisted verification/controlled import is intended; some identifier workflows exist.  
**Gap / contradiction / limitation:** No evidence of API contracts, permissions, service agreements, production credentials, data sharing authority or external service acceptance.  
**Interim expert recommendation (PROVISIONAL):** Use assisted verification/import until written API access, permitted purpose, data-sharing agreement, credentials, service limits, audit and incident arrangements exist.  
**Expert review required:** Integration architect; privacy lawyer; institutional partner.  
**Zambian legal/regulatory context:** Data Protection Act; ECT Act; relevant PACRA/ZRA/BoZ institutional rules.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


### BRD owner question / recorded product direction (12)


#### Q-01 — What is the project geography and location cardinality?

**Source disposition:** RESOLVED: project-to-site and project-to-area are many-to-many; projects may span non-contiguous sites; sites may host multiple projects; the same model applies in the pilot. The former one-anchor rule and DEC-PRJ-04 are superseded.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-02`.  
**Evidence observed:** Decision resolved in BRD; architecture and WP cards define many-to-many geography.  
**Gap / contradiction / limitation:** No WP02 implementation. The prior single-anchor model is superseded; tests must prove many-to-many and no anchor constraint.  
**Interim expert recommendation (PROVISIONAL):** Implement many-to-many geography with non-contiguous sites, multiple projects/site, project-site-area and effective-dated authority links. Do not retain superseded one-anchor constraints.  
**Expert review required:** GIS/land expert; agricultural operations lead.  
**Zambian legal/regulatory context:** Lands Act; Lands and Deeds Registry Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-02 — Who owns cooperative-created and farmer/enterprise-created projects?

**Source disposition:** RESOLVED: the owning enterprise/profile is explicit and distinct from funder, site owner, land-use authority and participants. Cooperative-created projects are cooperative-owned; member-owned projects remain member-owned; registered enterprise projects remain in their own tenant.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01 / WP-V5-02`.  
**Evidence observed:** Member operating profile and legal enterprise profile distinguish ownership; project assignment/workspace support.  
**Gap / contradiction / limitation:** Project owner versus funder, landowner, land authority and participant needs explicit domain model in WP02/03.  
**Interim expert recommendation (PROVISIONAL):** Store project owner as a legal/person profile reference distinct from funder, landowner, authority holder, operator and participants; require explicit ownership/authority evidence.  
**Expert review required:** Corporate/cooperative lawyer; product architect.  
**Zambian legal/regulatory context:** Companies Act; Co-operative Societies Act; Lands Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-03 — How may information be observed by an external tenant?

**Source disposition:** RESOLVED: source-generated projections are allowed; packages are an alternative delivery mode. External tenants never receive direct source-tenant access.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / SUPPORTING CONTRACTS** — owner WP: `WP-V5-01 / WP-V5-07`.  
**Evidence observed:** Projection/workspace support scenarios exist.  
**Gap / contradiction / limitation:** Full source-side projection and recipient copy controls not implemented.  
**Interim expert recommendation (PROVISIONAL):** Implement source-generated, allow-listed projections and recipient-owned packages; external parties have no direct source-tenant access.  
**Expert review required:** Privacy/security architect.  
**Zambian legal/regulatory context:** Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-04 — Can a member participate in multiple projects?

**Source disposition:** RESOLVED: yes; many-to-many through explicit, scoped assignments.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Project membership/assignment model and PostgreSQL integration tests exist.  
**Gap / contradiction / limitation:** Need complete assignment scope dimensions and WP03 acceptance, not simply membership multiplicity.  
**Interim expert recommendation (PROVISIONAL):** Keep many-to-many assignments and explicit scoped authority; implement full scope dimensions in WP03 and test revocation.  
**Expert review required:** Cooperative governance specialist; security architect.  
**Zambian legal/regulatory context:** Co-operative Societies Act/by-laws; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-05 — How is a registered sole-proprietor business represented?

**Source disposition:** RESOLVED as a distinct enterprise/business profile and Symphony tenant linked to the natural person. Legal note: business-name registration does not by itself create a separate body corporate; the platform tenant is not a legal-personhood assertion.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Business name sole proprietor represented as business profile; legalPerson false; tenant distinct from natural person.  
**Gap / contradiction / limitation:** Registrar mapping and legal classification must be reviewed against current PACRA law/practice; avoid overclaiming separate legal personality.  
**Interim expert recommendation (PROVISIONAL):** Keep business-name profile distinct from natural person but do not assert separate body corporate. Legal-person flag must be backed by reviewed legal-form rules, not user selection alone.  
**Expert review required:** PACRA/company lawyer.  
**Zambian legal/regulatory context:** Companies Act 2017 and PACRA rules/practice.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-06 — What governance mechanics apply to companies?

**Source disposition:** RESOLVED: reuse common workflow mechanics only; company authority, titles, directors, secretary, shareholders/beneficial owners, board resolutions, delegation and signing mandates remain company-specific.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01 / WP-V5-05`.  
**Evidence observed:** Legal form and generic governance profile exist.  
**Gap / contradiction / limitation:** Company governance mechanics, board/shareholder resolutions and signing mandates remain future WP05.  
**Interim expert recommendation (PROVISIONAL):** Implement separate company authority profile with directors, company secretary, shareholders/beneficial owners, board/shareholder resolutions, delegation and signatory mandates.  
**Expert review required:** Company lawyer; company secretary.  
**Zambian legal/regulatory context:** Companies Act 2017.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-07 — Where is meeting audio processed?

**Source disposition:** RESOLVED by DEC-V5-009: capture may be offline; all transcription, translation and extraction processing is server-side after upload; original audio is preserved; human review/approval is mandatory. Provider and accuracy targets remain open.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **NOT YET IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** Offline capture/server-side processing direction recorded.  
**Gap / contradiction / limitation:** No audio workflow implementation.  
**Interim expert recommendation (PROVISIONAL):** Implement offline original capture and post-upload server processing, with review/approval before formal use.  
**Expert review required:** Privacy/cybersecurity; language specialist.  
**Zambian legal/regulatory context:** Data Protection Act; Cyber Security Act 2025; ECT Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-08 — What is the code-switching release posture?

**Source disposition:** RESOLVED: discovery/trial only until a reliable mitigation is evaluated; do not claim production-ready code-switching.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **POLICY DIRECTION RECORDED; NOT IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** Discovery/trial-only code-switching posture recorded.  
**Gap / contradiction / limitation:** Need benchmark corpus, dialect-specific quality, uncertainty detection, escalation and no auto-approval. No production claim.  
**Interim expert recommendation (PROVISIONAL):** Maintain discovery/trial-only posture until benchmark corpus, dialect/code-switch performance, confidence and human escalation pass approved acceptance.  
**Expert review required:** Language technology specialist; field linguist.  
**Zambian legal/regulatory context:** Data Protection Act where recordings identify people.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-09 — What is the official working translation?

**Source disposition:** RESOLVED: English is the platform working translation; preserve original audio and original-language source.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **POLICY DIRECTION RECORDED; NOT IMPLEMENTED** — owner WP: `WP-V5-05`.  
**Evidence observed:** English working translation; original language/audio retained.  
**Gap / contradiction / limitation:** Need bilingual transcript alignment, versioning, translator identity/provider provenance and review UI.  
**Interim expert recommendation (PROVISIONAL):** Retain source-language audio/transcript and English working translation as linked versions with provider, reviewer and corrections.  
**Expert review required:** Language specialist; records manager.  
**Zambian legal/regulatory context:** ECT Act; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-10 — What does cooperative membership expose from a member's own project?

**Source disposition:** RESOLVED: a project created by a member under the member operating profile inside the cooperative tenant is affiliated/observable by default, but is not thereby cooperative-owned. A separately registered enterprise tenant is not directly visible; it exchanges only authorised projections/packages.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Member operating profile and project observation/assignment foundations exist.  
**Gap / contradiction / limitation:** Need precise affiliation/observation versus ownership and explicit cross-tenant projection controls; no implicit visibility of separate enterprise tenant.  
**Interim expert recommendation (PROVISIONAL):** Represent cooperative affiliation/observability separately from ownership and legal tenant. Member-owned project visibility must be scoped; separate enterprise tenant remains external unless authorised disclosure.  
**Expert review required:** Cooperative lawyer; privacy/security architect.  
**Zambian legal/regulatory context:** Co-operative Societies Act; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-11 — How is TPIN treated?

**Source disposition:** RESOLVED: flag as missing where applicable; do not make it a universal member/profile enrolment blocker. Apply configured legal/institution/transaction gates only where validated.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED** — owner WP: `WP-V5-01`.  
**Evidence observed:** Onboarding/applicability and identifier workflows exist; requirement catalogue and legal-source seed foundations.  
**Gap / contradiction / limitation:** TPIN must be conditional by validated transaction/institution rule; current seed/configuration must be audited for universal blockers.  
**Interim expert recommendation (PROVISIONAL):** TPIN should be conditional, transaction-specific and sourced from current law/institution policy; missing identifier may be a warning where not mandatory.  
**Expert review required:** Tax lawyer/accountant; institutional compliance officer.  
**Zambian legal/regulatory context:** Tax statutes and ZRA requirements as currently applicable.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


#### Q-12 — How is independent enterprise self-registration treated?

**Source disposition:** RESOLVED: full V5 product capability, outside pilot KPIs/journeys unless separately approved; normal authority and permission rules apply when invoked.  
**Formal status preserved:** `DEFERRED_FOR_DEVELOPMENT` (source tracker value: `DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER`)  
**Implementation assessment:** **PARTIALLY IMPLEMENTED / OUT OF PILOT** — owner WP: `WP-V5-01`.  
**Evidence observed:** Identity/legal enterprise onboarding architecture supports independent profile concepts.  
**Gap / contradiction / limitation:** Full self-registration capability is not proven complete; outside pilot KPI scope but still a V5 product requirement.  
**Interim expert recommendation (PROVISIONAL):** Keep independent enterprise self-registration in V5 roadmap, outside pilot metrics. Require normal legal-form, authority, privacy and tenant-isolation controls.  
**Expert review required:** Product owner; legal-form specialists.  
**Zambian legal/regulatory context:** Companies Act; Co-operative Societies Act; Data Protection Act.  
**Activation recommendation:** Keep synthetic/configurable/non-live until the applicable authority approves and acceptance evidence is recorded.


## 11. Controlled configuration requirements and non-configurable invariants

The PRCML should expose a catalogue of typed configuration schemas and policy bundles, not arbitrary code. Minimum record attributes: configuration ID/type/schema version; scope; value; source decision IDs; legal/source citations; proposer; owner; approval authority; approval evidence; status; effective dates; expiry/review trigger; version; predecessor/supersedes; activation scope; test bundle; rollback/supersession event; and audit reference.

**Must remain code-enforced/non-overridable:** tenant isolation; server-side authorisation; least privilege; cryptographic integrity and audit immutability; authentication; safe secret handling; mandatory statutory prohibitions; no unapproved live external disclosure; no representation of indicative/simulated data as executed/verified; and no irreversible deletion without authorised retention/legal-hold checks.

**Should be configurable:** eligibility thresholds and exceptions; legal-form requirement applicability; evidence categories and review routes; institution/programme checklists; approval quorum/roles where law/by-laws permit; operational workflow states; audio provider and language profiles; retention schedules only within lawful constraints; disclosure field allow-lists; integration provider selection; NFR targets; pricing and fee schedules after commercial approval.

## 12. Traceability and remediation record template

Every subsequent expert review should append, not overwrite, a record with: `decision_id`, `review_event_id`, `reviewer_name`, `qualification`, `organisation`, `review_scope`, `review_date`, `evidence_refs`, `disposition`, `conditions`, `approved_policy_version`, `affected_components`, `migration_required`, `test_ids`, `activation_authority`, `remediation_owner`, `target_date`, and `closure_evidence`.

## 13. Assessment limitations

This is a static assessment of the supplied archive. I did not execute Phase 0/1/WP00/WP01 test suites, connect to hosted CI, inspect live repository branch protection, validate external API access, interview institutions, inspect production infrastructure or obtain legal opinions. Test outcomes and candidate statuses are reported from repository closeout/status artefacts and are labelled as such. Source-code presence is not a substitute for runtime verification. Legal references are primary/secondary public sources checked on 17 December 2026; counsel must verify amendments, subsidiary legislation, commencement and current regulator guidance.

**Approval record:** No subject-matter expert approvals are granted by this document. All substantive recommendations remain provisional pending named expert review and accountable authority approval.
