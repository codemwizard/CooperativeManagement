# 09 — Source and Version Lineage Register

**Document ID:** SYMPHONY-LIN-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled supporting artefact; subject to owner approval with the v1.6 core specification.  
**Authority:** This register records provenance and precedence. It does not create or amend product requirements.

## 1. Purpose

This register identifies the source materials used to establish the current Symphony V5 specification baseline, the role of each source, the treatment applied, and the limits of what each source can prove. It is intended to prevent historical drafts, audit evidence, repository artefacts, implementation plans and proposed overlays from being mistaken for current normative requirements.

The current core specification is **BRD v1.6 → PRS v1.6 → SDD v1.6**. All three remain drafts pending approval. The hierarchy is directional: the BRD establishes business intent; the PRS specifies required product behaviour; the SDD specifies the technical design that satisfies the PRS. A downstream document cannot silently amend an upstream decision.

## 2. Normative hierarchy and precedence

| Rank | Source | Authority | Conflict treatment |
|---:|---|---|---|
| 1 | Explicit, current product-owner decisions and clarifications, once incorporated into the BRD | Authority for business/product choices | Incorporate in the BRD. A historical recommendation or assistant-generated proposal does not acquire owner authority merely by appearing in a draft. |
| 2 | `01_SYMPHONY_BRD_v1.6_DRAFT.md` | Business requirements, outcomes, business rules, scope, actor/ownership model and business acceptance | Governs the PRS and SDD. If a downstream statement conflicts, raise a defect and correct the downstream document. |
| 3 | `02_SYMPHONY_PRS_v1.6_DRAFT.md` | Product behaviour, functional/non-functional requirements, workflows, states, permissions and acceptance scenarios | Governs the SDD's product behaviour. The SDD must not reinterpret or narrow a PRS requirement without an upstream change. |
| 4 | `03_SYMPHONY_SDD_v1.6_DRAFT.md` | Technical architecture, domain model, persistence, command/event, API, policy, workspace and test design | Governs technical implementation design only within the BRD and PRS. It is not evidence that the design has been implemented. |
| 5 | Canonical supporting artefacts, after reconstruction from the approved core | Decisions, traceability, NFR acceptance, work packages, detailed architecture supplements and validation reports | Must be regenerated or reconciled against the approved BRD/PRS/SDD. They cannot override them. |
| 6 | Historical drafts, overlays, audit reports, repository snapshots and external references | Historical context, evidence or legal/technical reference | Use only for the stated evidentiary purpose. Never treat them as a competing requirements authority. |

Where a current owner direction has not yet been incorporated into the BRD, it must be recorded as an owner clarification pending incorporation, not silently applied by a downstream artefact. Where the BRD is silent, the PRS may specify necessary product detail only if it does not create a new business policy. Where the PRS is silent, the SDD may select a technical design only if it preserves the required product behaviour and records material trade-offs.

## 3. Source inventory and treatment

| Source / artefact | Contents and provenance | Role in this baseline | Treatment / authority |
|---|---|---|---|
| `Prototype.zip` | Supplied repository archive. Includes `Prototype/Read-First/README.md`, complete BRD/PRS/SDD v1.1 draft documents, application/domain/database code, migrations, tests and evidence. | Structural source for the original three-document hierarchy and repository evidence for the supplied code snapshot. | Repository and historical specification evidence only. The Read-First README expressly establishes BRD → PRS → SDD. Repository contents are not proof of production deployment or current target-database state. |
| `Prototype/Read-First/01_SYMPHONY_BRD_v1.1_DRAFT.md` | Complete 738-line BRD v1.1 draft in the supplied Prototype archive. | Historical full business-document structure and baseline. | Historical predecessor; superseded by BRD v1.6 when approved. Retain for lineage, not as a competing authority. |
| `Prototype/Read-First/02_SYMPHONY_PRS_v1.1_DRAFT.md` | Complete 823-line PRS v1.1 draft in the supplied Prototype archive. | Historical full product-document structure and baseline. | Historical predecessor; superseded by PRS v1.6 when approved. |
| `Prototype/Read-First/03_SYMPHONY_SDD_v1.1_DRAFT.md` | Complete 730-line SDD v1.1 draft in the supplied Prototype archive. | Historical full design-document structure and baseline. | Historical predecessor; superseded by SDD v1.6 when approved. |
| `Prototype/Read-First/README.md` | States the three-document hierarchy and key corrections, including no project creation during enrolment and the distinction between P2 capability and pilot scope. | Source of document-order and historical design context. | Retain as historical hierarchy evidence. The current BRD/PRS/SDD bodies are the operative drafts. |
| `SYMPHONY_V5_AUDIT_Assess.zip` | Contains `AUDIT_REPORT.md`, `TRACEABILITY_MATRIX.csv`, `Start-Here.md` and a `Version-1.2-Documents` directory with BRD/PRS/SDD v1.2 drafts. | Historical audit and review evidence; source for defects identified during earlier review. | Audit report and CSV remain evidence, not specification authority. The v1.2 documents are historical drafts and must not override v1.6. |
| `SYMPHONY_V5_Specification_Pack_v1.3_DRAFT.zip` | Coordinated v1.3 draft pack containing BRD, PRS, SDD, decision register, matrix, NFR schedule, work-package coverage plan, README and reconciliation/change log. | Intermediate coordinated specification baseline. | Historical predecessor. Use to understand lineage and preserved requirements; v1.6 is the current core draft. |
| `SYMPHONY_V5_Specification_Pack_v1.4_REVISION.zip` | Revision archive containing BRD/PRS/SDD v1.4, supporting documents 00–19 and an Implementation/V5 planning tree. | Primary v1.4 reconciliation input and source of downstream supporting artefacts. | Historical draft. The archive has version-control defects and contradictory legacy decisions; do not treat its appended overlays or copied matrices as reconciled merely because they are in the archive. |
| `01_SYMPHONY_BRD_v1.4_DRAFT.md` within the v1.4 archive | Cover/control metadata and body/overlay do not share one version identity; it combines v1.3 body material with v1.4 owner clarification. | Historical BRD source. | Superseded by consolidated BRD v1.6. Retain the original requirement history and source aliases where semantics remain stable. |
| `02_SYMPHONY_PRS_v1.4_DRAFT.md` and `03_SYMPHONY_SDD_v1.4_DRAFT.md` within the v1.4 archive | Full PRS and SDD drafts with v1.4 overlay material. | Historical product and design sources. | Superseded by PRS/SDD v1.6. Their requirements and design content were reconciled, not blindly copied. |
| `05_CONSOLIDATED_DECISION_REGISTER_v1.4_DRAFT.md` | Canonical DEC-V5-001…023 register; document body identifies itself as v1.3 despite the v1.4 filename. Includes the obsolete one-location project decision and older observation semantics. | Starting point for decision-ID lineage and historical dispositions. | Rebuilt as v1.6. DEC-V5-004 and DEC-V5-005 remain historical IDs but their former dispositions are explicitly superseded. |
| `09_SOURCE_AND_VERSION_LINEAGE_REGISTER_v1.4_DRAFT.md` | Short lineage table referring to v1.3, v1.2 and Prototype sources. | Starting point for this register. | Replaced by this fuller source inventory, precedence and evidence-boundary record. |
| `18_ARCHITECTURE_DECISIONS_AND_OUTSTANDING_ISSUES_v1.4_DRAFT.md` | Owner-directed architecture summary and residual issue list. | Starting point for the architecture-decision/issue companion. | Rebuilt as v1.6 against BRD/PRS/SDD v1.6. |
| `Symphony-V5-Documentation_V1.5.zip` | Semantic reconciliation register, proposed matrix/NFR schedule/coverage plan and implementation sequence. Its register states that its proposals are not owner-approved. | Reconciliation analysis and proposed requirement additions/acceptance coverage. | Apply only where confirmed by the owner. The user's clarification explicitly approved OD-01…OD-10 dispositions, including the new requirement identifiers; unapproved recommendations remain proposals. |
| User clarification supplied as `Pasted text.txt` on 13 December 2026 | Explicit owner direction on project/site/activity cardinality, identity and tenant boundaries, source-generated projections, C4, revocation, leased land, 5 ha threshold, assurance levels, aggregation and acceptance coverage. | Direct source of owner decisions incorporated into BRD/PRS/SDD v1.6. | High-authority owner input. The unresolved 5 ha subject/calculation basis and other explicitly open gates remain open; the clarification does not approve them by implication. |
| `SYMPHONY_V5_Core_Specification_v1.6_DRAFT.zip` | Contains exactly the consolidated BRD, PRS and SDD v1.6 draft documents. | Current upstream specification baseline for this v1.6 downstream revision. | Controlling draft source. This register and the decision/architecture companion derive from these exact files. Approval is still pending. |
| `Implementation/V5/*` in the v1.4 archive | Repository baseline, target source tree, implementation sequence, traceability and initial work-package cards. | Historical implementation-planning inputs. | Not revised in this stage. Must be rebuilt after the decision register, traceability matrix and work-package plan are stabilised. |
| External legislation and standards references | Statutes, regulations and standards identified in BRD/PRS/SDD and this register. | Legal/technical source references for validation. | Not product-owner decisions. Legal counsel or competent specialist must confirm applicability, current commencement, interpretation and implementation obligations before live enforcement or claims of compliance. |

## 4. External legal source register — identity and registration

The following sources support the distinction between a natural person, a registered business name, an incorporated company and other organisations. They are references for legal validation, not a complete legal opinion.

| Source | Relevant point | Specification treatment |
|---|---|---|
| Companies Act No. 10 of 2017, especially sections 14–16 | Incorporation and separate legal status of a company registered under the Act. | A registered company is modelled as a distinct legal person, identified by its company registration evidence/number. A director, shareholder, beneficial owner or signatory remains a distinct natural person. |
| Registration of Business Names Act No. 16 of 2011, as amended by Act No. 24 of 2025 (effective 1 January 2026) | Registration of business names/firms; a business name is a designation under which a business is carried on and does not itself establish that every registered business name is a separate body corporate. | A PACRA-registered sole-proprietor/business-name profile is a distinct Symphony enterprise/workspace record where enrolled separately, but legal proprietor remains the natural person. Do not model the business name as a company. |
| Non-Governmental Organisations Act No. 16 of 2009, as amended by Act No. 13 of 2020 | Existing NGO registration framework in the legal sources reviewed. | Capture the relevant registration evidence and legal form. Do not infer that every NGO is a PACRA-incorporated company or has a PACRA company number. |
| Non-Governmental Organisations Bill No. 6 of 2025 | A proposed replacement framework; the National Assembly page records the Bill at First Reading / deferred, rather than as an enacted Act in the source reviewed. | Do not encode the Bill as current law. Recheck enactment/commencement before live NGO onboarding rules are approved. |
| Other applicable statutes and constituting instruments | May govern trusts, associations, partnerships, SPVs, societies and other legal arrangements. | Require competent registrar/authority, registration or constituting evidence, legal form, status and authorised representatives to be recorded per form. Do not impose a universal PACRA-only rule. |

Official/reference links:
- Companies Act No. 10 of 2017 (PACRA): https://www.pacra.org.zm/wp-content/uploads/2021/09/CompaniesAct2017.pdf
- Registration of Business Names Act, 2011 (ZambiaLII, current consolidated version): https://zambialii.org/akn/zm/act/2011/16/eng@2026-01-01
- Registration of Business Names (Amendment) Act No. 24 of 2025 (National Assembly): https://www.parliament.gov.zm/sites/default/files/documents/acts/Act%20No.%2024%20of%202025%2C%20The%20Registration%20of%20Business%20Names%20%28Amendment%29%20Act.pdf
- Non-Governmental Organisations Act, 2009 (ZambiaLII): https://zambialii.org/akn/zm/act/2009/16/eng@2020-12-02
- Non-Governmental Organisations Bill No. 6 of 2025 (National Assembly status): https://www.parliament.gov.zm/node/12287

## 5. Repository evidence boundary

The supplied `Prototype.zip` was inspected as an archive. The snapshot contains 50 SQL migration files through prefix `0049`. Prefixes `0006` and `0022` are duplicated. The migration runner lexically sorts filenames and explicitly records `0022_wp2_3_ta_semantic_identity.sql` as superseded without replay; migration `0034_preserve_legacy_ta_semantic_identity.sql` repairs the legacy-applied state. The archived `evidence/phase1/wp6.3/migration.log` records 50 successful migration records in the environment represented by that historical log. This does not prove the current state of any live or target database.

Migration `0048_wp6_3_institutional_read_scope.sql` implements a same-tenant institutional cooperative read-scope record: both the institutional assignment and target cooperative are constrained to the same `tenant_id`. It does not implement the V5 source-tenant reporting service, separate-tenant projections, package issue/import, indicator aggregation on recipient copies or the full remediation return channel. The v1.6 SDD therefore treats migration 0048 as a Phase 1 capability to understand, not as the target V5 cross-tenant exchange architecture.

The supplied migration set does not define the V5 many-to-many Project↔Site/Area, Activity↔Location/Member, shared-allocation or controlled-exchange schema. No V5 project/site/activity implementation or corresponding V5 data-preservation requirement is evidenced in this supplied snapshot. This is a static archive finding, not a claim about an external database that was not supplied or queried. V5 is therefore specified as a clean target model; no legacy V5 project/site compatibility layer, backfill or dual-write is required on the evidence currently available.

## 6. Version lineage

| Version | Core documents | Supporting artefacts | Lineage status |
|---|---|---|---|
| v1.1 | Complete BRD/PRS/SDD in Prototype Read-First | Read-First README | Original full-document draft baseline. |
| v1.2 | BRD/PRS/SDD in audit archive | Audit report and CSV | Historical review version; PRS v1.2 was incomplete according to the v1.3 reconciliation record. |
| v1.3 | Coordinated BRD/PRS/SDD and initial supporting pack | Decision register, matrix, NFR schedule, work-package plan, reconciliation log | Intermediate coordinated draft. |
| v1.4 | BRD/PRS/SDD with appended owner clarification material | Supporting documents 00–19 and implementation tree | Inconsistent version identity and unresolved contradictory normative body content; historical source only. |
| v1.5 | No replacement core BRD/PRS/SDD | Semantic reconciliation overlay and proposed downstream updates | Proposed overlay; user later confirmed specific owner decisions. Not itself normative. |
| v1.6 | Consolidated BRD/PRS/SDD | Three-document core ZIP | Current upstream draft baseline. |
| v1.6 | No changes to BRD/PRS/SDD | Lineage, decision register and architecture issue companion only | Current downstream revision stage. |

## 7. Change control and update rules

1. Every source must be identified by exact filename, version, archive and role. A filename alone is not proof of authority.
2. Preserve stable requirement and decision identifiers where the underlying meaning remains stable. If a decision is materially reversed, retain the old ID as superseded and assign a new canonical ID to the new disposition.
3. Do not infer owner approval from an assistant recommendation, an overlay, a test case, a code comment or an implementation card.
4. A repository claim must identify the exact archive/snapshot and whether it is static inspection, test execution, migration replay, environment inspection or human acceptance.
5. A legal or standards reference must identify the exact instrument/edition and must not be converted into a claim of compliance or certification.
6. After the BRD/PRS/SDD are approved, regenerate the master traceability matrix, NFR acceptance schedule, work-package plan and detailed domain supplements from those approved documents. Do not manually preserve obsolete rows simply to avoid changing an old matrix.
7. Any change to a business rule or product behaviour starts in the BRD or PRS as appropriate, is impact-analysed through the hierarchy, and is then reflected in the SDD and supporting artefacts.

## 8. Approval

| Role | Required confirmation | Status |
|---|---|---|
| Product owner | Source hierarchy, owner decisions and current core baseline | Pending |
| Product/domain architect | Requirement lineage and semantic consistency | Pending |
| Engineering lead | Repository evidence boundary and design lineage | Pending |
| Legal/privacy reviewer | Current legal sources and form-specific registration interpretation | Pending |
| QA lead | Acceptance/traceability source lineage | Pending |

This register is a controlled draft. It records what was inspected and how it was treated; it does not certify that any supporting artefact, code, database or live environment is approved or operational.
