# Greenfield Agent Guide — Complete the Symphony V5 v2.0 Supplementary Specification Pack

**Status:** Agent execution guide; not a normative specification and not an approval record.  
**Core baseline:** The six v2.0 core documents supplied alongside this guide, including the corrected SDD.  
**Purpose:** Enable an agent with no prior conversation history to reconstruct, reconcile, generate, and validate every remaining supplementary document without changing the approved meaning of the core specification.

---

## 1. Mission and hard boundaries

You are completing the supplementary documentation set for Symphony V5 v2.0. You are not redesigning Symphony, reopening settled product decisions, inventing missing requirements, or implementing software.

Your task is to create the remaining supplementary documents and implementation-planning artefacts from the six core documents. Existing v1.6 documents and the previous v2.0 downstream pack are historical working material. They may contain useful structure and content, but they are not authoritative where they conflict with the current six core documents.

### 1.1 The six authoritative inputs

Treat these exact files as the controlling baseline:

1. `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md` — business purpose, scope, actors, outcomes, business rules, constraints and business-level decisions.
2. `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md` — normative product requirements, functional requirements, domain invariants, NFRs, acceptance scenarios and requirement IDs.
3. `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md` — target technical design, domain/persistence model, commands/events, APIs, security boundaries, design contracts and explicit requirement-to-design mappings.
4. `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv` — machine-readable BRD/PRS/SDD/acceptance traceability.
5. `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.md` — human-readable explanation of the traceability matrix.
6. `V2.0_RECONCILIATION_AND_VALIDATION_NOTES.md` — known reconciliation, validation, lineage and outstanding-gate record.

The two folders in the supplied core package are duplicate publication locations. Confirm the six files are byte-identical between those locations before using them. Choose one location as the working source; do not independently edit both copies. At the end, mirror the final files byte-for-byte if the publication convention still requires both directories.

### 1.2 Precedence rules

Apply this precedence when documents disagree:

1. Explicitly approved owner decisions, if accompanied by an identifiable approval record and scope.
2. Current BRD for business intent and scope.
3. Current PRS for normative product behaviour and acceptance.
4. Current SDD for technical design, subject to the BRD/PRS and traceability contracts.
5. Current master traceability CSV/Markdown as a cross-reference and consistency check, not as authority to create new requirements.
6. Reconciliation notes for status, lineage and known unresolved matters.
7. Supplementary documents and implementation artefacts being regenerated.
8. Prior v2.0 or v1.6 drafts, repository notes, old plans, and agent inference.

If the six core documents conflict with each other, do not silently choose one. Record a discrepancy with exact IDs/sections, impact, proposed resolution, and the decision owner required. Stop dependent document generation where the unresolved conflict would change its content.

### 1.3 Non-negotiable constraints

- Preserve requirement IDs, decision IDs, acceptance-test IDs, NFR IDs, work-package IDs and domain terminology exactly.
- Do not invent acceptance criteria, numerical NFR thresholds, legal interpretations, provider commitments, data-retention periods, cryptographic choices, or implementation status.
- A design contract is not evidence of implementation. Do not claim a migration, API, UI, test, control, or integration exists unless independently evidenced by the repository and test outputs.
- Keep Symphony's boundaries intact: it records and governs evidence/readiness; it does not become a lender, credit decision-maker, fund manager, custodian, payment executor, guarantee issuer, or legal certifier merely because a supplementary document uses those words.
- Keep source-tenant authority and recipient/provider access boundaries intact. Do not introduce direct cross-tenant row references or uncontrolled source-data access.
- Preserve approval-gated NFR values as unresolved. Do not turn a blank, TBD, or approval-gated field into a guessed target.
- For this audit-remediation cycle, apply only the explicit audit corrections recorded in the remediation report: synchronize the master matrix with corrected SDD §21, add direct BR→PRS→SDD traceability, align OD-10/OD-05 decision records, and normalize SDD §21 command/persistence tokens. Keep all core files `DRAFT_PENDING_REVIEW`; these corrections are not formal approval. After this corrected core set is accepted as the review candidate, freeze it for downstream generation. Any later core change requires a recorded change request, impact analysis and refreshed working fingerprints.
- Do not create supplementary documents in this run unless explicitly asked to execute the guide. This guide describes what a future greenfield agent must create.

---

## 2. Start-up procedure for an agent with no prior context

### Step 1 — Inventory and freeze the input set

1. List all files in the supplied core package and record relative paths, sizes and working SHA-256 fingerprints.
2. Confirm that exactly six unique core documents are present in each of the two mirrored core folders.
3. Compare each corresponding file byte-for-byte. Any difference is a stop condition until reconciled.
4. Record per-file working fingerprints in the lineage/manifest as revision-integrity aids only. Do not call them the canonical pack hash. Preserve distinct historical/source-archive fingerprints as provenance observations; the canonical approved-pack SHA-256 is generated only after the complete pack has passed review, all required approvals are recorded and the approved document set is frozen.
5. Extract the existing supplementary v2.0 pack and original v1.6 pack into separate read-only directories. Never use either as the write destination.

**Pre-handoff reconciliation for this supplied baseline:** the `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv` must be synchronized from corrected SDD §21 before the six-file baseline is frozen. In particular, replace the broad `/exchange/*`, `/finance/*`, and `/exports/*` aliases with the exact route families in SDD §21/§11, and add `candidate_decisions` to the FR-GOV-007 persistence mapping. Validate all 148 PRS/design rows against SDD §21. After this reconciliation and the other explicitly listed audit corrections, mark the six-file set as the complete review candidate. Record working per-file fingerprints, but do not assign a canonical pack checksum while documents are still changing. The final approved-pack hash is generated only after approval and freeze.

### Step 2 — Read the six core documents in order

Read the complete BRD, then PRS, then SDD, then CSV and matrix explanation, then reconciliation notes. Do not rely on snippets or previous agent summaries.

Create a local source index containing:

- every BRD objective/business rule/decision and its status;
- every PRS requirement ID and exact requirement text;
- every AT/NAT scenario ID and the requirement IDs it verifies;
- every NFR ID, classification, threshold, evidence method, and approval status;
- every SDD section, table/entity, command, event, route family, security boundary and design mapping;
- every work-package ID and dependency specified in the SDD;
- every open issue, approval gate and explicit exclusion in the reconciliation notes.

### Step 3 — Build a discrepancy register before drafting

Compare the six core documents against one another. For each discrepancy record:

`Issue_ID | Source_A | Source_B | Exact_ID_or_section | Description | Normative_Impact | Proposed_Disposition | Owner_Decision_Required | Affected_Documents | Status`.

At minimum run these checks:

- PRS §14.1 acceptance-test/card groupings equal the unions derived from PRS §13 scenarios.
- PRS §13/§13.1 scenario IDs and requirement IDs are represented correctly in the CSV.
- Every PRS requirement has a corresponding SDD §21 design mapping or an explicitly justified cross-cutting treatment.
- Every SDD §21 table/entity, command/event and route reference exists in the corresponding SDD design catalogue/sections or is explicitly identified as an intentional conceptual reference.
- NFR classifications and approval statuses agree across PRS, SDD, reconciliation notes and generated NFR schedule.
- SDD work-package dependencies agree between the work-package sequence and dependency sections.
- No stale v1.6/v1.9 text remains where the current baseline explicitly supersedes it, except historical lineage references that are clearly labelled as such.

Do not interpret a passing text comparison as proof that the design is technically correct. It proves only that the documents agree with one another.

### Step 4 — Build a generation dependency graph

Use this order. A downstream document must never be treated as an independent source of truth:

`BRD + PRS + SDD + traceability CSV → decision/NFR/lineage registers → architecture/domain supplements → work-package and QA planning → consistency/validation reports → final manifest and revision summary`.

Where two outputs depend on each other, define a controlled generation sequence and rerun both after either changes. In particular, the NFR schedule depends on PRS NFR definitions and scenario evidence; the work-package plan depends on SDD sequencing and the traceability matrix; the implementation traceability matrix depends on the final work-package decomposition.

---

## 3. Supplementary document inventory and required work

The following are the remaining artefacts to create or fully regenerate. Preserve the established filenames and v2.0 naming convention unless the owner approves a naming change. The existing v2.0 pack may contain drafts of some items; regenerate them from the core rather than applying isolated patches to stale copies.

### 3.1 Pack-level documents

| File | Purpose | Required content and changes |
|---|---|---|
| `00_RECONCILIATION_AND_CHANGE_LOG_v2.0_DRAFT.md` | Master change and reconciliation history | Record the audit findings and their dispositions; distinguish fixed, deferred, out-of-scope and approval-gated items; identify the six core files and their hashes; document that the SDD now aligns candidate-decision and transcript-review persistence, removes the broad `/onboarding/*` route, and aligns §21 route references with §11 route declarations. Do not mark approvals complete without evidence. Carry forward the AUD-001 source archive hash discrepancy as non-blocking but unresolved until canonical freeze. Include AUD-006 formal sign-off and AUD-010 quantitative NFR thresholds as open gates. |
| `05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md` | One authoritative index of product, architecture, legal, security, operational and NFR decisions | Reconcile every decision referenced in BRD/PRS/SDD and the audit/reconciliation record. Preserve decision IDs and wording. For each item record status (proposed/accepted/rejected/deferred/superseded), rationale, authority, source sections, affected requirements/design/work packages, and evidence. Do not convert a recommendation into an approved decision. Explicitly isolate decisions requiring owner approval. |
| `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md` and `.csv` | Executable NFR acceptance schedule | Regenerate from PRS NFR catalogue and NAT procedures. Maintain one row per NFR with exact ID, classification, requirement, threshold/value, measurement method, test environment, evidence artefact, pass/fail rule, owner, and approval state. Ensure `NFR-OFF-001` is classified consistently as Binary / structural and its schedule status is `NOT_APPLICABLE` (not `NOT_YET_APPROVED`) where the criterion is not a numeric threshold. Keep any optional synchronization latency SLA separate under `NFR-PERF-001` / `PB-10`; do not invent a number. Keep PB-04/PB-10 quantitative thresholds approval-gated until approved. CSV and Markdown must be generated from the same structured source and cross-validated. |
| `07_V5_WORK_PACKAGE_AND_ACCEPTANCE_COVERAGE_PLAN_v2.0_DRAFT.md` | Maps requirements and acceptance coverage to implementation work packages | Rebuild the mapping from SDD work-package sections, SDD §21, PRS AT/NAT scenarios and the current dependency sequence. Include all WP-V5-00 through WP-V5-08, ownership, entry/exit criteria, prerequisites, requirement coverage, AT/NAT coverage, evidence expectations and blocked/approval-gated items. Ensure WP-V5-06 dependencies match SDD §§16.1 and 22 (WP-V5-01 through WP-V5-05). Show uncovered requirements and scenarios explicitly; do not force-fit them into a WP. |
| `08_SPECIFICATION_README_v2.0_DRAFT.md` | Reader orientation and navigation | Explain document roles, normative hierarchy, how to use the six core docs and supplementary pack, version/lineage, status labels, traceability conventions, open gates, and what is explicitly not implementation evidence. Remove stale v1.6/v1.9 assumptions. Identify the exact core baseline hashes. |
| `09_SOURCE_AND_VERSION_LINEAGE_REGISTER_v2.0_DRAFT.md` | Provenance and version chain | Record source artefacts, source archive hashes, document revisions, extraction paths, generated outputs, dates, tool/agent provenance where available, and relationships between v1.6, earlier v2.0 drafts, audit report, and final v2.0 core. Distinguish a document hash from an archive hash. Do not claim the historical archive hash is canonical until the owner freezes it. |
| `16_CROSS_DOCUMENT_CONSISTENCY_REPORT_v2.0_DRAFT.md` | Cross-document reconciliation results | Run and report deterministic checks across all core and supplementary documents. Include exact IDs/sections, expected versus actual values, pass/fail, and command/script evidence. Cover PRS §14.1, CSV mapping, SDD §21, SDD §4.8/§6.2/§6.3/§11, NFR schedule, WP dependencies and implementation coverage. Distinguish structural checks from semantic review. |
| `17_TRACEABILITY_VALIDATION_REPORT_v2.0_DRAFT.md` | Traceability completeness and integrity | Validate BRD→PRS→SDD→AT/NAT→WP→QA artefact links. Report missing, duplicate, orphaned and many-to-many mappings. Confirm each acceptance scenario tests stated requirement behaviour and no requirement is marked covered solely because it appears in a table. Include reproducible validation commands and raw counts. |
| `18_ARCHITECTURE_DECISIONS_AND_OUTSTANDING_ISSUES_v2.0_DRAFT.md` | Architecture decision log and unresolved design issues | Separate settled architecture from unresolved options. Link each issue to exact requirements, SDD sections, risks, decision owner and stop condition. Carry forward open NFR thresholds, source hash freeze, formal approvals, legal/provider validation and any unresolved implementation assumptions. Do not reopen accepted decisions without a documented trigger. |
| `19_FINAL_REVISION_AND_CHANGE_SUMMARY_v2.0_DRAFT.md` | Final package revision summary | Summarize what changed in this v2.0 generation, list all files and hashes, report validation outcomes, identify excluded work, list all open approvals and release gates, and state clearly that a draft package is not a signed-off or implementation-authorized baseline. |

### 3.2 Domain and architecture supplements

| File | Purpose | Required content and changes |
|---|---|---|
| `10_EVIDENCE_GOVERNANCE_AND_ASSURANCE_ARCHITECTURE_v2.0_DRAFT.md` | Evidence lifecycle, provenance and assurance architecture | Align with SDD evidence entities, versions, acquisition/derivation/custody, attestations, verification/challenges, legal holds, disposition, integrity checks, exports and assurance. Include `evidence_legal_holds`, `evidence_disposition_records`, and the explicitly declared `/evidence/exports/*` route. Specify authority checks, exact-version binding, append-only history, hold blocking, disposition approval, provenance and evidence states. Keep verification distinct from lender/legal decisions and avoid claims of tamper-proofness absent a defined control and proof. |
| `11_MULTI_SITE_PROJECT_AND_ACTIVITY_ARCHITECTURE_v2.0_DRAFT.md` | Sites, areas, projects, land authority, activities and allocations | Align project/site cardinality, site reuse, core-site/hub distinction, land eligibility, owner/tenant separation, creator-based contiguous holding assessment, assignments, activities, participant/location attribution and shared allocation with SDD §§4, 7 and 9. Include boundary history, threshold policy versioning, authority evidence, and all relevant acceptance scenarios. Do not alter land thresholds or legal interpretation. |
| `12_MEMBER_CONTRIBUTION_SCOPE_AND_ASSIGNMENT_SPECIFICATION_v2.0_DRAFT.md` | Assignment and contribution scope model | Align project assignments, contribution-scope versions, members/person identities, activity participation, member contributions, shared allocations and attribution with SDD and PRS. Define effective dates, versioning, change history, authorization, evidence and project ownership boundaries. Ensure assignment does not imply project ownership or automatic legal membership. |
| `13_TENANT_ISOLATION_AND_CONTROLLED_INFORMATION_EXCHANGE_v2.0_DRAFT.md` | Tenant security, disclosure and exchange | Align tenant-local data, RLS/security boundaries, source-side disclosure authorisations, projection profiles/runs, signed packages, recipient-owned imports, provider assignment, task-scoped access and submission return paths. Reflect the exact §11.2 routes and replace generic `/exchange/*` references with declared route families. Include provider assignment creation/revocation and expiry, disclosure revocation, least privilege, tenant identity separation, no direct cross-tenant source-row references, and denial/audit evidence. |
| `14_LEGAL_FORM_GOVERNANCE_AND_AUTHORITY_SPECIFICATION_v2.0_DRAFT.md` | Applicant legal-form, governance and authority rules | Derive legal-form branches, applicant categories, identity, person-enterprise relationships, cooperative membership, company governance, board resolutions, officer roles, delegations, signing mandates and applicability from BRD/PRS/SDD. Make clear which rules are platform behaviour and which require legal/owner confirmation. Preserve distinction between a cooperative office and company authority. Do not invent statutory requirements or treat an example as universal law. |
| `15_DOCUMENT_COMPLETENESS_AND_RETENTION_REPORT_v2.0_DRAFT.md` | Document/record completeness and retention | Derive document requirements from requirement catalogue/applicability, onboarding-person requirements, evidence records, retention policy and legal holds. Distinguish required, conditionally required, optional, missing, expired, not applicable and pending verification. Define retention/disposition only where the core establishes policy; otherwise mark the rule for decision. Include the new evidence hold/disposition records and exact evidence version. Do not claim a legal retention period without source authority. |

### 3.3 Implementation/V5 planning artefacts

Create or regenerate the entire `Implementation/V5/` tree. These are planning and test-specification artefacts, not proof that code exists. The canonical QA feature filenames are exactly `a01_acceptance.feature`, `b01_acceptance.feature`, `b02_acceptance.feature`, `b03_acceptance.feature`, `c01_acceptance.feature` through `c06_acceptance.feature`, `e01_acceptance.feature`, `f01_acceptance.feature`, `g01_acceptance.feature`, `o01_acceptance.feature`, `p01_acceptance.feature`, `r01_acceptance.feature`, and `x01_acceptance.feature` (lowercase card prefix, two-digit card number, `_acceptance.feature`). Generate only the card files represented by PRS §14.3; do not invent missing cards.

| File or group | Required work |
|---|---|
| `README.md` | Explain the implementation plan's scope, relationship to the six core docs, how to navigate WPs/QA, status semantics, prerequisites, and non-implementation caveat. |
| `APPLY_NOTES.md` | Provide safe application instructions: source baseline, order of work, prerequisites, migrations/test-data rules if specified, no destructive actions, evidence capture, stop conditions, and required approvals. Do not invent migration commands or claim an apply operation has run. |
| `IMPLEMENTATION_SEQUENCE.md` | Reconstruct dependency order from SDD §§16 and 22 and WP dependency tables. Include a machine-checkable dependency graph or structured dependency table. Validate that the WP-V5-06 dependencies are WP-V5-01 through WP-V5-05. Detect cycles and missing WP IDs. |
| `REPOSITORY_BASELINE.md` | Describe repository state only after inspecting the actual repository. Record commit, branch, runtime/tool versions, source-tree observations, build/test commands and results with dates. If no repository is supplied or accessible, mark repository facts as unverified; never infer them from old notes. Fix heading numbering and stale baseline references. |
| `TARGET_SOURCE_TREE.md` | Propose the target code/module structure derived from SDD bounded contexts and work packages. Every path must have an owning WP and design reference. Label proposed paths as target structure, not existing files. |
| `TRACEABILITY_MATRIX.md` | Create implementation-level traceability linking BRD/PRS IDs, SDD design contracts, WP, source/module target, AT/NAT, QA feature/scenario and evidence artefact. Generate from the master matrix and WP decomposition, not manually copied stale mappings. |
| `WORK_PACKAGE_TEMPLATE.md` | Define a repeatable WP contract: objective, scope/non-scope, dependencies, requirements, design references, domain changes, commands/events/APIs, migration contract, security, acceptance scenarios, test layers, evidence, rollback/recovery, exit gate and stop conditions. Keep fields machine-readable where possible. |
| `work-packages/wp-v5-00-architecture-and-tenant-foundation.md` | Define foundation work only: tenant identity/boundaries, platform architecture, persistence/event/audit foundations, authorization and shared contracts from SDD. Preserve dependency role as foundational prerequisite. |
| `work-packages/wp-v5-01-person-membership-and-legal-form-identity.md` | Cover identity, member/person profiles, enterprise profiles, affiliations, authority/delegations, onboarding, legal-form applicability and associated KYC loops. Include new profile/delegation/onboarding design contracts and acceptance IDs. |
| `work-packages/wp-v5-02-sites-land-authority-and-project-geography.md` | Cover sites, areas, boundary history, land-use authority, threshold policy, land eligibility assessment, project geography and activation gate. |
| `work-packages/wp-v5-03-assignment-contribution-scope-and-activity-attribution.md` | Cover assignments, contribution-scope versions, activity/location/participant attribution, member contribution and shared allocations. |
| `work-packages/wp-v5-04-evidence-and-assurance.md` | Cover evidence capture/versioning, provenance, custody, integrity, verification/challenge, legal holds, release, approved disposition, exports and assurance. Explicitly include hold/disposition entities and commands. |
| `work-packages/wp-v5-05-governance-and-server-side-audio.md` | Cover meeting governance, server-side audio processing, immutable audio records, jobs, transcript versions, transcript review events and candidate decisions. Ensure human review is version-bound and candidate decisions are not automatically adopted as approved resolutions. |
| `work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md` | Cover operational, procurement, inventory, assets, production, cashbook, reconciliation, budgets, business plans, financing assumptions, facilities, buyer/commercial workflows. Use the corrected dependencies on WP-V5-01 through WP-V5-05 and match the SDD sequence exactly. Preserve non-custodial/no-credit-decision/no-funds-movement boundaries. |
| `work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md` | Cover disclosure authorisation/revocation, projections, package issue/import, recipient views, provider assignment create/revoke, task access, submissions and review. Align with exact route families and no cross-tenant row sharing. |
| `work-packages/wp-v5-08-cross-cutting-hardening-and-nfr-acceptance.md` | Cover cross-cutting security, reliability, observability, performance, offline/sync, retention, backup/recovery and NFR verification exactly as specified. Separate approved thresholds from pending PB-04/PB-10 values. No numeric targets may be invented. |
| `qa/features/*.feature` | Regenerate each feature file from PRS AT/NAT scenarios and WP coverage. Preserve scenario IDs and normative Given/When/Then semantics. Every scenario must have a concrete test oracle and evidence expectation. Avoid broad feature files that claim coverage without executable assertions. |

### 3.4 Additional package metadata and validation artefacts

- `PACK_MANIFEST_v2.0.json`: enumerate all included files, relative paths, SHA-256, document class, version/status, and source dependencies. The manifest must describe actual files in the final archive.
- `GENERATION_VALIDATION_RESULTS_v2.0.md`: record commands, tool versions, date, input hashes, output hashes, pass/fail, counts, exceptions and limitations. Do not report a check as passed unless it was actually run.
- If the pack uses other generated validation scripts or schemas, include them only when useful and documented; do not silently expand the agreed output scope.

---

## 4. Critical technical reconciliation rules

### 4.1 NFR-OFF-001 and NAT-005

The PRS classifies `NFR-OFF-001` as Binary / structural. NAT-005 verifies structural preservation of supported command classes and their original command identity/timestamps; it is not a numeric synchronization-latency test. In Doc 06, set the NFR acceptance status to `NOT_APPLICABLE` where the row is a binary/structural classification rather than an unapproved numeric threshold. If a separate latency objective is desired, it belongs under `NFR-PERF-001` / `PB-10` and remains approval-gated until the owner approves a measurable value and test method.

### 4.2 Work-package sequencing

The SDD is authoritative for the dependency sequence. WP-V5-06 depends on WP-V5-01, WP-V5-02, WP-V5-03, WP-V5-04 and WP-V5-05. Make the same dependency set appear in Doc 07, `IMPLEMENTATION_SEQUENCE.md`, the WP-V5-06 document, and any manifest/graph representation. Do not add or remove dependencies based on convenience. Run a cycle check and verify every referenced WP exists.

### 4.3 SDD persistence, commands, events and routes

Use the corrected SDD as the contract:

- `candidate_decisions` and `transcript_review_events` are both explicit tenant-local persistence elements for governance/audio review.
- FR-GOV-007 must reference the corresponding persistence objects and `Transcript.Review` / `TranscriptReviewed` contract.
- Onboarding API references must use the specific declared `/onboarding/cases/*`, person-specific, bank-account-verification and credit-bureau-consent route families; do not reintroduce a blanket `/onboarding/*` route.
- Finance references in traceability must resolve to the explicit route families declared in SDD §11.1; do not use a generic `/finance/*` substitute.
- Exchange references must resolve to the explicit source/recipient/provider route families in SDD §§11.1–11.2; do not use `/exchange/*` as a catch-all.
- Evidence export uses `/evidence/exports/*` within the evidence API family; do not introduce an unrelated `/exports/*` route.
- Every route named in a supplement or work package must be present in SDD §11 or be raised as a proposed SDD change for owner approval.

### 4.4 Evidence lifecycle and authority

Across all supplements and WPs, keep these distinctions explicit:

- evidence item identity versus evidence content version;
- acquisition versus derivation versus custody;
- recorded evidence versus verified/assured evidence;
- challenge/dispute versus correction/replacement;
- legal hold placement/release versus retention disposition;
- an authorised disposition decision versus the technical deletion/retention action;
- human transcript review versus adoption/approval of a candidate decision.

An active legal hold blocks disposition. Transcript review must bind to an exact derived transcript version. Candidate decisions remain drafts until the required human authority approves them.

### 4.5 Cross-tenant exchange

The source tenant controls disclosure. A provider assignment is task-scoped, purpose-bound, time-bounded and revocable. The provider receives only the authorised projection/material. Returned submissions are new inbound records, not direct edits to source records. Recipient data is a recipient-owned imported copy. No supplement may introduce cross-tenant foreign keys to source rows, direct source database access, source session sharing, or an unbounded provider role.

---

## 5. Required generation method

1. Build structured intermediate data from the six core docs (CSV/JSON/YAML as appropriate) for requirements, scenarios, NFRs, decisions, routes, entities, commands/events and WPs.
2. Generate repetitive matrices and coverage tables from that data rather than hand-editing them.
3. Draft explanatory architecture supplements only after their source mappings are fixed.
4. Draft each WP only after the work-package dependency graph and requirement coverage are stable.
5. Generate QA feature files from the acceptance catalogue; do not create new AT/NAT IDs.
6. Generate the cross-document, traceability, completeness and revision reports after all target documents have been generated.
7. Run the full validation suite after the final edit. If any source document changes, rerun every dependent generation and validation step.

For every generated document, include a small provenance block stating: source baseline version, source document names, generated/revised date, draft status, and whether content was generated or manually reviewed. Avoid unsupported claims about AI or tooling if not recorded.

---

## 6. Mandatory validation and release gates

### 6.1 Structural validation

- All expected files exist exactly once at their canonical path.
- Markdown headings are sequential and correctly nested; no duplicate or skipped numbering introduced by generation.
- CSV files parse cleanly, have stable headers, valid quoting, unique primary keys and no accidental blank rows.
- JSON manifests parse and list the exact archive contents.
- Mirrored core documents are byte-identical.
- No stale file names, v1.6 normative references, old v1.9 reconciliation tails or stale “rebuild downstream later” language remain, except in clearly labelled historical lineage.

### 6.2 Requirement and traceability validation

- Every BRD objective/business rule is mapped to relevant PRS requirements or explicitly marked non-requirement/decision.
- Every PRS requirement is represented in the master matrix and mapped to an SDD design contract or a justified cross-cutting mechanism.
- Every AT/NAT scenario maps to one or more requirements and has an expected observable outcome.
- Every requirement is assigned to a WP or explicitly marked out of implementation scope with owner approval.
- Every WP has defined entry/exit criteria, dependencies, tests and evidence.
- No orphan IDs, duplicate IDs, invalid references, missing design rows or ungrounded coverage claims.

### 6.3 Architecture consistency validation

- SDD §4.8 persistence inventory reconciles with §21 persistence mappings.
- SDD §6.2 commands reconcile with §6.3 events and §21 mappings.
- SDD §11 route catalogue reconciles with every route in §21 and every supplementary document/WP.
- SDD §16.1 and §22 dependencies reconcile with Doc 07 and implementation sequence.
- FR-GOV-007 references `candidate_decisions` and `transcript_review_events` consistently with the persistence catalogue and review flow.
- Evidence hold/release/disposition commands, events, tables, authority and route are consistently represented.
- Provider assignment create/revoke and transcript review are consistently represented across design, supplements, WPs and QA.

### 6.4 NFR validation

- Each NFR has a type-appropriate acceptance method.
- Binary/structural NFRs are not treated as numeric SLAs.
- Numeric thresholds have an identified approver and approved value before being treated as release gates.
- Pending PB-04/PB-10 values remain visibly pending.
- No NFR is declared passed without reproducible test evidence.

### 6.5 Evidence and status validation

Every status must mean one of:

- `DRAFT_PENDING_REVIEW` — content exists but has not been formally accepted.
- `APPROVED` — supported by an identifiable approval record.
- `BLOCKED` — dependent work cannot proceed until a named condition is met.
- `DEFERRED` — explicitly postponed, with owner and trigger/date if known.
- `NOT_APPLICABLE` — requirement genuinely does not apply; rationale supplied.
- `NOT_YET_APPROVED` — a decision or threshold awaits approval.

These values are document/decision/approval states only. They must not replace implementation/test lifecycle values. For implementation and test columns, retain the SDD/Doc 08 vocabulary `NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED`, and `LIVE_ENABLED`; use those only in their corresponding implementation/test columns. Do not convert `NOT_STARTED` to `BLOCKED` or `DRAFT_PENDING_REVIEW`, and do not convert document approval state into implementation state. Do not use `APPROVED`, `PASS`, `CLOSED`, `IMPLEMENTED`, or `VALIDATED` based only on document presence or static cross-checks.


### 6.6 Formal approval workflow (AUD-006 — Overridden for Development; Deferred to QA / UAT)

> [!IMPORTANT]
> **FINAL OWNER OVERRIDE (`00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`):** By final Product Owner decision, `AUD-006`, `AUD-001`, `AUD-010`, and `PB-01`–`PB-11` are **overridden in full as Phase 2 development blockers**. Agents and engineers **must not stop work** on `WP-V5-00`–`WP-V5-08`. The formal multi-role approval, canonical SHA-256 freeze, and exact legal/regulatory/NFR validation steps below are **deferred to QA / UAT**, when the exact laws and regulations that apply are well known and defined.

The QA/UAT approval workflow (when revisited) is:

1. **Issue the complete review candidate.** Include BRD, PRS, SDD, synchronized master matrix, decision and NFR registers, all architecture supplements, all nine work packages, all 17 QA feature files, and the validation/change reports.
2. **Product Owner review.** Confirm business outcomes, scope, priorities, owner decisions, exclusions and acceptance intent.
3. **Architecture and Engineering review.** Confirm domain model, persistence, commands/events, APIs, tenant boundaries, migration posture, work-package sequencing, dependencies and feasibility.
4. **Legal/Policy review.** Confirm legal-form branches, statutory assumptions, land-use authority/evidence sufficiency, data-sharing terms, guarantee boundaries and all jurisdictional/external-policy gates.
5. **Security/Privacy review.** Confirm tenant isolation, access control, disclosure/revocation, data protection, residency, retention, evidence custody and privacy safeguards.
6. **QA/Test review.** Confirm requirement-to-test coverage, acceptance criteria, testability, evidence artefacts, NFR methods and release acceptance gates.
7. **Comment resolution.** Record each comment with ID, owner, severity, affected artefacts, disposition and evidence. Resolve material contradictions and issue a revised complete candidate for re-review.
8. **Explicit sign-off.** Each required role records Approve, Conditional approval or Reject against the exact version and scope. Record approver name/role, date, decision, conditions, evidence reference and any expiry/review trigger. Conditional approvals must have named owners and closure evidence.
9. **Update governance records.** Enter the sign-offs in BRD/PRS/SDD approval sections and the approval register; update only document/approval-state fields. Keep implementation/test lifecycle states (`NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED`, `LIVE_ENABLED`) separate.
10. **Freeze and fingerprint.** Once all required approvals and conditions for the intended implementation scope are satisfied, freeze the approved document set and repository source reference, generate the canonical approved-pack SHA-256, and record it in the final manifest.
11. **Authorise Phase 2.** Issue a distinct implementation authorisation naming the approved baseline, allowed scope, work-package entry conditions, external gates and release constraints.

No approver identity, signature, approval date or approval result may be fabricated. AUD-006 remains OPEN until the records exist. A documentation validation PASS is not an approval or implementation authorisation.


### 6.7 Phase 2 Authorisation vs. QA / UAT Live-Release Gate

**Phase 2 Development:** **AUTHORISED TO PROCEED IMMEDIATELY** by final Owner override (`00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`). Agents must proceed with `WP-V5-00`–`WP-V5-08` using configurable rules and synthetic/simulated inputs without halting for `DRAFT_PENDING_REVIEW`, `AUD-001`, `AUD-006`, `AUD-010`, or `PB-01`–`PB-11`.

**Live Production / Pilot Release Gate (Revisited at QA / UAT):** Live deployment, real personal/audio data, external disclosures, and binding commercial/guarantee activation remain gated until QA/UAT when the exact applicable laws and regulations are well known and defined, and:

- all documents are generated and cross-consistent;
- all traceability and structural checks pass;
- open decisions and approval gates are visible;
- the owner has reviewed the complete pack;
- formal approvals required by AUD-006 are recorded;
- quantitative NFR thresholds required by AUD-010/PB-04/PB-10 are approved or explicitly excluded from the release scope;
- the approved source reference and complete approved-pack SHA-256 are recorded after approvals and freeze; AUD-001 remains non-blocking during draft revision;
- required legal/provider/external validation is either completed or clearly listed as a pre-implementation condition.

A successful documentation validation does not itself authorize Phase 2, migrations, production deployment, partner onboarding or financial activity.


---

## 7. Open items deferred to QA / UAT (Non-Blocking for Development)

> [!NOTE]
> Per `00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`, none of the items below block Phase 2 implementation (`WP-V5-00`–`WP-V5-08`). All will be revisited during **QA / UAT** once exact applicable laws and regulations are well known and defined.

1. **AUD-001 — source archive / pack fingerprint:** NON-BLOCKING for development. Canonical approved-pack SHA-256 and source freeze are deferred to QA/UAT.
2. **AUD-006 — formal approvals:** OVERRIDDEN as a Phase 2 development blocker; multi-role sign-off is deferred to QA/UAT.
3. **AUD-010 — quantitative NFR thresholds:** PB-04/PB-10 values are NON-BLOCKING for development; proceed with configurable thresholds and synthetic fixtures, and finalise numeric targets at QA/UAT.
4. **Doc 06 — NFR-OFF-001:** set the schedule status to `NOT_APPLICABLE` for the binary/structural criterion; any optional latency target is a separate NFR-PERF-001/PB-10 decision.
5. **AUD-013 — heading numbering:** correct numbering in all affected downstream documents, especially implementation/repository documents, and run a heading-structure validator.
6. **External/legal/provider validation:** where the core requires external authority, provider, lender or legal interpretation, record the source and status. Do not treat an internal design as external confirmation.
7. **Repository baseline:** inspect the actual repository before asserting branch, commit, build/test status, runtime versions or source paths. Old repository snapshots are not proof of current state.

---

## 8. Required handoff outputs from the greenfield agent

When asked to execute this guide, deliver:

1. The complete supplementary document set listed in §3, with the exact v2.0 filenames and directory layout.
2. The full `Implementation/V5/` tree, including work packages and regenerated QA feature files.
3. A valid pack manifest with hashes for every output.
4. A generation/validation report with reproducible commands and actual results.
5. A discrepancy/open-decision register with owner actions and stop conditions.
6. A concise executive closeout stating what is complete, what uses configurable/synthetic defaults, and what is deferred to QA/UAT under `00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`. Do not stop Phase 2 development waiting for `AUD-001`, `AUD-006`, `AUD-010`, or `PB-01`–`PB-11`.

The agent must not create or alter the six core documents as part of supplementary generation. If a defect in a core document is discovered, stop the dependent work, report the exact defect and affected outputs, and request owner approval for a separate core-baseline revision.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
