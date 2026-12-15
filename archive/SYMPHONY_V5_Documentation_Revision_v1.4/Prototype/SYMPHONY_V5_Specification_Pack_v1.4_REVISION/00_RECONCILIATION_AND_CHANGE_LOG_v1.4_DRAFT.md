# 00 — Reconciliation and Change Log

**Document ID:** SYMPHONY-RECON-001  
**Version:** 1.3 — Draft  
**Purpose:** Record source recovery, document changes, unresolved decisions and baseline evidence boundaries.

## 1. Source hierarchy used

1. `Prototype/Read-First/README.md` defines the source document hierarchy.
2. Original complete BRD v1.1, PRS v1.1 and SDD v1.1 Markdown documents in `Prototype/Read-First` are the structural source.
3. Audit assessment report and v1.2 documents are review inputs and proposed corrections, not replacements for missing original content.
4. `Prototype.zip` is the implementation baseline supplied for this reconciliation. Repository presence is not proof of deployed or accepted behaviour.

## 2. PRS recovery and section-by-section disposition

The original PRS v1.1 has 20 top-level sections and 823 lines. The supplied PRS v1.2 draft has 391 lines and contains only the document front matter, Sections 1–5, the start of Section 6, and newly inserted Sections 21–22. It omits the original remainder of Section 6 and Sections 7–20. This is treated as an incomplete-document defect, not a scope deletion. The v1.3 PRS restores all original Sections 1–20, incorporates all substantive v1.2 changes visible in the partial source (DOM-002, FR-ID-004, FR-ID-008, FR-ID-010, FR-ID-012–019, WF-01 and owner-confirmed Q-01–Q-12 treatments), and adds AT-023–AT-030 for the new member profile, verifier, project-scope, independent enrolment, affiliation and site-or-plot acceptance cases.

| Original PRS section | v1.3 disposition |
|---|---|
| Front matter / authority | Retained and updated to v1.3; baseline filename corrected to supplied Prototype.zip. |
| 1 Product scope and outcomes | Retained from complete original. |
| 2 Scope, releases and capability states | Retained from complete original; P2 remains full V5 capability, outside pilot KPIs/journeys. |
| 3 Actors, parties and access concepts | Retained from complete original. |
| 4 Core domain model and business rules | Retained; member enrolment/no-project rule retained. |
| 5 Functional requirements (FRS) | Retained complete catalogue and legal-form branches. |
| 6 Core end-to-end workflows | Restored in full, including WF-01–WF-10. |
| 7 Data and evidence requirements | Restored. |
| 8 Roles, permissions and privacy rules | Restored. |
| 9 Business rules and state models | Restored. |
| 10 Non-functional requirements | Restored complete 16-ID catalogue; schedule produced separately. |
| 11 External integrations and service dependencies | Restored. |
| 12 Reporting and projections | Restored. |
| 13 Acceptance scenarios and release gates | Restored. |
| 14 Traceability and requirement governance | Restored. |
| 15 Implementation status reconciliation | Restored; repository status claims remain subject to code/test evidence. |
| 16 Dependencies, blockers and policy/documentation items | Restored. |
| 17 Pilot release acceptance | Restored. |
| 18 Decisions carried forward into SDD | Restored; contradictory member-enrolment summary corrected. |
| 19 Source documents and precedence | Restored; baseline reference updated. |
| 20 PRS approval and next document | Restored and versioned. |
| New v1.3 reconciliation note | Added as Section 21. |

## 3. BRD disposition

The complete BRD v1.2 draft was retained as the business baseline and versioned to v1.3. Its updated project ownership, no-project-on-enrolment, member self-attestation and field verification, cooperative-owned project contribution scope, independent enterprise, project-specific Affiliate Cooperative projection, site-or-plot anchor, legal-form branching, P2 scope and guarantee distinctions are retained. Q-01–Q-12 are treated as dispositioned product-owner questions, but specialist legal, commercial, engineering and release gates remain open where specified.

## 4. SDD disposition

The complete SDD v1.2 draft was retained as the technical baseline and versioned to v1.3. Explicit PRS requirement-family mappings were added in §22 and the detailed CSV matrix. The SDD's existing §17 decision statuses are retained. Repository statements are qualified where archive inspection cannot prove applied runtime state. The duplicate migration prefix 0022 remains an engineering verification item; no migration was renumbered or modified.

## 5. Decision namespace reconciliation

BRD and PRS reuse IB/PB numbering without globally stable semantics. Guarantee is BRD PB-14 but PRS PB-13. SDD-OD and ADR-SDD are local namespaces. The new decision register assigns DEC-V5-001…023 and preserves all source aliases. Resolved design decisions are separated from legal, commercial, engineering and release closure.

## 6. Work-package and acceptance mapping

The repository has a V4 phase plan, V4 task registry, V4 traceability matrix, Phase 2 draft cards and implementation evidence. Those are not a complete V5 work-package plan. The v1.3 matrix therefore establishes proposed V5 capability work-package families A–I based on SDD implementation increments, and marks them as proposed rather than approved task IDs. Existing PRS AT-001…AT-022 remain candidate acceptance scenarios. Repository Gherkin features and tests must be assigned to those scenarios by QA; no exact mapping is asserted where source documents do not supply it. A superseding V5 integrated implementation plan is required to turn these families into approved WP/task IDs, dependencies, owners, acceptance tests and evidence gates across all capabilities.

## 7. Repository and migration verification boundary

Static archive inspection confirms: root workspace/package scripts exist; API, domain, DB and workspace packages exist; test and verification scripts exist; 50 SQL migration files run through prefix 0049; prefixes 0006 and 0022 are duplicated; the migration runner sorts filenames and explicitly records one 0022 migration as superseded without replay, with migration 0034 providing repair; integration tests cover this path; and archived `evidence/phase1/wp6.3/migration.log` reports 50 migration records applied successfully. This does not establish the live/current target database ledger or production schema state. No full test suite or database migration execution is claimed by this documentation pass. SDD-OD-01 is PARTIALLY RESOLVED, with target-environment ledger and clean replay still open.

## 8. Material residual issues before approval

1. Product owner must approve BRD/PRS/SDD v1.3 as the normative baseline.
2. Product/architecture/QA must approve every `REVIEW_REQUIRED` matrix mapping and exact AT-to-feature/test assignment.
3. Engineering must create the integrated V5 WP/task registry and phase/dependency graph, including all P2 capabilities.
4. Engineering/database must verify migration registry/application state, especially duplicate 0022 prefix.
5. Legal/privacy must validate data roles, lawful basis, retention, site tenure, speech provider and live guarantee instrument.
6. Commercial must validate buyer/supplier/financier contracts.
7. Product/engineering/operations must approve numerical NFR targets and workload model.
8. QA/operations must execute and attach acceptance evidence; repository files alone are not proof of passing gates.

## 9. Document inventory

- `01_SYMPHONY_BRD_v1.3_DRAFT.md`
- `02_SYMPHONY_PRS_v1.3_DRAFT.md`
- `03_SYMPHONY_SDD_v1.3_DRAFT.md`
- `04_MASTER_TRACEABILITY_MATRIX_v1.3_DRAFT.md` and `.csv`
- `05_CONSOLIDATED_DECISION_REGISTER_v1.3_DRAFT.md`
- `06_NFR_ACCEPTANCE_SCHEDULE_v1.3_DRAFT.md` and `.csv`

All are coordinated draft artefacts. None is approved or baselined until the stated review and approval gates are met.


## v1.4 revision status
This document is retained from v1.3 as the starting control artifact. The v1.4 owner-clarification overlay and five controlled supporting specifications are included in this pack. Detailed row-level reconciliation and acceptance validation remain review activities; do not treat copied matrices as automatically reconciled.
