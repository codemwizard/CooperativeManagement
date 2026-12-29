# Agent Execution Directive — Stakeholder, Competitor and Evidence Reconciliation

**Document ID:** SYMPHONY-V5-AGENT-RECON-001  
**Version:** 1.1  
**Status:** Revised draft execution directive; owner approval is required for any post-exit WP re-entry or change to approved scope. This revision corrects baseline-status contradictions, serial sequencing, and the remediation path manifest.  
**Prepared:** 29 December 2026  
**Applies to:** The active `Prototype` repository and its V5 implementation-plan process.  
**Primary source set:**  
- `Prototype-V5-Stakeholder-Competitor-Reconciled/Symphony_Stakeholder_Competitor_V5_Implementation_Reconciliation.md`
- `Prototype-V5-Stakeholder-Competitor-Reconciled/Symphony_V5_Evidence_and_Requirement_Reconciliation_Review.md`
- `Prototype-V5-Stakeholder-Competitor-Reconciled/Latest-Remediation.txt` (superseded navigation hint)
- `Prototype-V5-Stakeholder-Competitor-Reconciled/Latest-Remediation-v1.1.txt` (corrected path manifest)
- The corresponding implementation, PRS, SDD, QA, migration and carry-forward files under `Prototype-V5-Stakeholder-Competitor-Reconciled/Prototype/`

---

## 1. Instruction to the implementation agent

Use **Option 3 — the hybrid approach**.

The externally produced `Prototype-V5-Stakeholder-Competitor-Reconciled/` directory is a review/change-set source. It is not the active implementation baseline and must not be copied wholesale into the active repository. Read its findings, compare each proposed change with the active repository and its governing carry-forward process, then apply only the reconciled changes through the active repository's existing WP, traceability, QA, migration and evidence processes.

This document is the self-contained instruction for that work. The agent must not depend on the external directory remaining present after the task starts.

**Do not:**
- copy the external `Prototype/` subtree over the active `Prototype/` directory;
- treat `Latest-Remediation.txt` as a reliable path manifest without correcting and verifying each path;
- overwrite the active PRS, SDD, WP cards, acceptance inventory or feature files wholesale;
- change historical WP closeout evidence, candidate hashes, review records or signed exit decisions;
- mark AT-084–AT-090, AT-077 or any other scenario as implemented, executable, passed or accepted without current candidate-bound evidence;
- silently reopen a closed WP, change a primary requirement owner, or bypass the serial WP process;
- turn a requirement comparison into credit scoring, a lending decision, taxonomy certification or a prediction of approval;
- turn buyer/off-taker document extraction into an authoritative requirement without human confirmation against the source;
- treat an internal field observation as independent external verification.

The intended result is a reconciled, traceable implementation plan and controlled carry-forward, not a bulk file merge.

## 2. Baseline and source precedence

### 2.1 Establish the real active baseline first

Before changing any file, inspect the active repository itself:

1. Record the repository root, branch, `HEAD` commit, working-tree status and untracked files.
2. Record the current WP and gate state from the active repository's signed exit decisions, candidate manifests, independent review records and hosted CI evidence.
3. Confirm the current PRS, SDD, master traceability matrix, WP cards, acceptance inventory, Cucumber feature files and carry-forward register.
4. Compare the active repository with the supplied reconciled archive only as an input comparison. Do not assume the archive is newer in every file or that the archive's duplicated copy is authoritative.
5. Preserve any pre-existing user changes. Do not reset, clean, stash, or overwrite the worktree without explicit owner permission.

The supplied archive is a snapshot, not proof of the active repository's present `HEAD`. The active repository and its current evidence are authoritative for execution.

### 2.2 Source precedence

Apply this precedence when sources disagree:

1. Current active repository state and its exact-candidate evidence.
2. Existing owner-approved decisions, signed WP exit decisions, accepted independent reviews and controlled baseline documents.
3. Current active PRS/SDD and their traceability/QA artifacts.
4. Existing carry-forward register and governing WP execution/closeout process.
5. The two external reconciliation reports as findings and proposed elaboration.
6. `Latest-Remediation.txt` as an imperfect navigation hint only.

The two external reconciliation reports are not approved BRD/PRS/SDD amendments. Their own status statements say they are review/remediation inputs, not implementation acceptance or owner approval.

### 2.3 Verified WP exit status in the supplied active-repository snapshot

The supplied archive has no `.git` directory, so it is not possible to establish its live branch, `HEAD`, working-tree status, or whether the files are identical to the current remote repository. The following is the status evidenced by the repository documents included in this snapshot; the implementation agent must verify it again in the actual working repository before acting.

- **WP-V5-01:** the signed owner exit decision and independent review both record `ACCEPTED` on the evidence set identified by candidate `cb8187c5fac267f69f7aa2fce35408f8ab3682dc` and hosted CI `7e1608c4f2f3f9bf380548087b2816fcd3cae254`. `PROCESS_AND_CI_IMPLEMENTATION_STATUS.md` also records development exit accepted. However, `WP-V5-01-IMPLEMENTATION-CLOSEOUT.md` contains a contradictory later paragraph saying the current candidate lacks a reviewer-authored review and owner decision. That paragraph conflicts with the signed records it links to and with the status table. Treat this as a **documentation inconsistency** to reconcile by checking exact candidate/tree lineage and the signed records; do not infer that WP-V5-01 is open, and do not rewrite its historical signed records.
- **WP-V5-04:** the signed owner exit decision and amended independent review both record `ACCEPTED_WITH_APPROVED_EXCEPTIONS` for candidate `41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae`, with hosted run `51294068653` / merge SHA `2f485868b9721585a9d713dcf2a6dda7f661e703` on the identical tree. `AT-016` remains unimplemented/unexecuted as an approved exception under `CF-EG-09`; WP-V5-04 retains primary acceptance ownership and must reopen integrated AT-016 acceptance after the WP-V5-07 provider-tenant exchange is delivered. Treat older carry-forward-register text that says the WP-V5-04 exit is pending as stale process text requiring an auditable correction, not as a reason to invalidate the signed exit.
- **Current serial sequence:** `PROCESS_AND_CI_IMPLEMENTATION_STATUS.md` and `IMPLEMENTATION_SEQUENCE.md` identify WP-V5-00 through WP-V5-04 as development-exit accepted and WP-V5-05 through WP-V5-08 as not started. WP-V5-05 is therefore the next serial work package, subject to its own start gate. The older carry-forward register text describing WP-V5-04 as the current serial package is stale relative to the signed WP-V5-04 exit decision and current status table.

If AT-084/085 require WP-V5-01 changes or AT-086/087 require WP-V5-04 changes, they are **post-exit additions**. They require an explicit owner-approved controlled re-entry or separately governed follow-on disposition. Do not insert them retrospectively into historical accepted candidates. A new implementation candidate, regression, evidence manifest, independent review and owner decision are required for any authorised re-entry.

### 2.4 Snapshot limitation and live-repository check

This ZIP is a file snapshot, not a Git working tree. Before any write operation, the agent must obtain the actual repository's `git status --short --branch`, `git rev-parse HEAD`, `git rev-parse HEAD^{tree}`, branch/upstream and remote state. If the actual working tree differs from this snapshot, the agent must re-run the compatibility/path comparison against the actual checkout. Do not report a snapshot hash as a Git commit or claim that a remote repository state was verified from this ZIP alone.
---

## 3. What the external change set is trying to achieve

The architectural objective is to connect three things while retaining one canonical domain/evidence model:

1. **What a stakeholder requires** — versioned lender, buyer, programme, statutory or framework criteria.
2. **What the enterprise actually does or records** — identity, authority, production, inputs, inventory, quality, finance and governance records.
3. **What evidence supports those records** — exact versions, provenance, custody, assurance, freshness, limitations and any unresolved contradiction.

The external material correctly warns against creating separate stakeholder-specific copies of the enterprise or evidence model. Stakeholder views should be reproducible, versioned projections over canonical records. A projection is not itself a workflow, authorisation, transaction, assurance decision or guaranteed delivery.

### 3.1 Evidence lifecycle and assurance

The legacy prototype distinguishes evidence existence from confidence/reliability. Its effective states include absence, assertion, support, verification, dispute and staleness. V5 has useful foundations—immutable evidence versions, support/admission, provenance, derivation, custody/integrity, attestations, discrepancy history, verifier mandates and assurance-policy records—but the review says the complete claim/evidence/intended-use/date assessment is not yet demonstrated end to end.

The required outcome is to answer:

> For this claim, exact evidence version, intended use and assessment date, what is the effective assurance state, why, and what limitations or unresolved contradictions apply?

Do not implement a simplistic global `verified` flag. Distinguish at least:
- assertion / self-attestation;
- supporting evidence;
- internal or field observation;
- internal verification;
- independent external verification;
- dispute / contradiction;
- stale or expired evidence;
- absence of evidence.

A field-agent observation must not be promoted to the same assurance class as an independent verifier's governed finding. The legacy `FieldAgentJourney` direct `mark_verified` path is specifically identified as unsafe to copy without correction. Preserve the separation between assignment, finding submission, evaluation and assurance promotion.

Existing CF-EG-01 through CF-EG-09 remain relevant. Do not replace, renumber or silently close them.

### 3.2 Stakeholder requirement comparison

V5 already has a requirement catalogue and applicability model (`FR-CMP-001`–`FR-CMP-007`, AT-048). The missing capability is an operational comparison of multiple versioned stakeholder requirement sets against the same canonical enterprise records and exact evidence versions.

Add AT-089 as a reusable requirement-to-evidence gap assessment. Each criterion must expose, as applicable:
- source/authority and source version;
- effective date and applicability result/rationale;
- required evidence and evidence actually available;
- exact evidence/version references;
- assurance class and freshness;
- gap, discrepancy, limitation and required follow-up;
- mapping/profile version and reproducible assessment context.

Two-lender comparison is a possible pilot interaction, not a live lender integration. The illustrative Lender A/Lender B example in the source report is not actual lender data. Obtain explicit Product Owner approval before making two-lender comparison a pilot commitment. Keep lender requests, dossiers, questions, responses and decision-status workflows under WP-V5-07 (`FR-EXT-006`, AT-074). The comparison must not calculate credit scores, infer creditworthiness, predict approval or make a financing decision.

### 3.3 Buyer/off-taker production and quality requirements

Add AT-090 for source-linked capture and comparison of buyer instructions. The workflow is:

1. Preserve the original buyer document, provenance, version and effective period.
2. Extract or manually capture structured criteria (product/variety, quantity, delivery window, production practice, quality, sampling and other explicit terms).
3. Keep machine/OCR extraction in draft status.
4. Require an authorised human to confirm each structured criterion against the original source before it becomes an applicable requirement.
5. Compare confirmed criteria with production plans, crop cycles, field activities, forecasts, harvest, grading, storage, lots and quality samples.
6. Record discrepancies with the source passage, criterion/version, observed/planned value, variance, responsible party and follow-up.
7. Preserve the assurance status and provenance of the enterprise evidence used in the comparison.

Do not invent thresholds, infer binding contractual status from indicative correspondence, or imply buyer acceptance. Primary ownership is WP-V5-06; WP-V5-04 supplies evidence assurance and WP-V5-07 controls authorised exchange.

### 3.4 First-class input application

The external set adds a typed `input_application` activity, not a generic activity-description field. It records the source input issue, inventory lot/item, production cycle, crop/stage, plot, applied quantity/unit, treated area/unit, method, applying person, recording actor and exact supporting evidence versions. It emits `InputApplicationRecorded`; corrections emit `InputApplicationRevised` and preserve prior versions.

The implementation slice adds:
- `apps/api/src/routes/activities.ts`;
- `apps/api/src/activity-repository.ts`;
- `migrations/0091_wp_v5_06_input_application_activity.sql`;
- `migrations/0092_wp_v5_06_input_application_revisions.sql`;
- `apps/api/src/__tests__/activity-input-schema.test.ts`;
- `apps/api/src/__tests__/activity-scope.postgres.integration.test.ts`;
- related WP-V5-06, PRS, SDD, traceability, inventory and O01 feature updates.

This is a partial implementation slice, not completed acceptance. The external review explicitly leaves canonical input-issue, inventory-lot/item and production-cycle source tables/foreign keys, source existence checks, quantity reconciliation, UI/form, operational fixtures and AT-077 execution outstanding. An application remains an assertion until supported and appropriately verified.

The supplied main snapshot has migrations through `0090`; the external subtree has `0091` and `0092`. Before applying them, check the live migration runner, naming/order rules, schema dependencies, tenant-scoped composite keys, rollback/forward-correction policy and clean replay. Never assume the two migrations can be applied solely because their numbers follow `0090`.

---

## 4. Reconciled work-package disposition

| Work item | Canonical acceptance | Primary owner | Supporting owner(s) | Required treatment |
|---|---|---|---|---|
| Member account bound to existing member/person profile | AT-084 / B01 | WP-V5-01 | WP-V5-00, WP-V5-08 as needed | Re-entry/carry-forward decision required if WP-V5-01 is closed. Identity binding must not create a second tenant or legal sole-proprietor enterprise. Invitation, recovery and revocation model requires product/security disposition. |
| Effective-dated, evidence-backed person-enterprise authority | AT-085 / B03 | WP-V5-01 | WP-V5-02 consumer; WP-V5-04 evidence support | Re-entry/carry-forward decision required if WP-V5-01 is closed. Add effective-from/to, revocation and exact evidence-version linkage using canonical relationship/evidence models. Resolve by role and evaluation time; never select an arbitrary/earliest relationship. |
| End-to-end evidence acquisition | AT-086 / E01 | WP-V5-04 | WP-V5-01 claim linkage; WP-V5-08 security/reliability | Re-entry/follow-on decision required if WP-V5-04 is closed. Resumable upload, quarantine, validation/security scan, server digest, immutable original, append-only acquisition events, idempotent retry and exact-version claim link. |
| Evidence/action/purpose-scoped authorisation | AT-087 / E01 | WP-V5-04 | WP-V5-07 exchange; WP-V5-08 security | Re-entry/follow-on decision required if WP-V5-04 is closed. Extend existing capacity grants/mandates; do not create a parallel authorisation subsystem. Evaluate exact resource/version, action, purpose, tenant, scope, validity and revocation. |
| Reliable institutional event delivery | AT-088 / X01 | WP-V5-07 | WP-V5-08; WP-V5-04 where evidence exchange is involved | Add dispatch, retry/backoff, idempotency, dead-letter handling, telemetry, revocation and recipient acknowledgement. A worker that merely marks outbox rows delivered is not reliable dispatch. |
| Reusable multi-stakeholder requirement mapping | AT-089 / P01 | WP-V5-06 | WP-V5-04 assurance; WP-V5-07 projections | Implement over canonical evidence and versioned requirement sets. Do not duplicate stakeholder data or imply compliance, taxonomy alignment, certification or lender approval. |
| Buyer instruction capture and production/quality discrepancy detection | AT-090 / F01 | WP-V5-06 | WP-V5-04 assurance; WP-V5-07 exchange | Human-confirmed source-linked requirements and reproducible comparisons. Source extraction is draft until confirmed. |
| Input issue-to-application-to-harvest/lot genealogy | AT-077 / O01 | WP-V5-06 | WP-V5-03 attribution; WP-V5-04 evidence | Apply the typed activity slice only after migration/API review. Complete canonical source records, foreign keys, quantity/area reconciliation, correction history, UI and acceptance fixtures. |

**Ownership rule:** primary ownership remains with the WP shown above. Supporting WPs provide dependencies and evidence; they do not absorb the primary acceptance scenario. In particular, AT-016 remains WP-V5-04 primary acceptance with the approved WP-V5-07 implementation handoff under CF-EG-09. AT-088 does not replace AT-016 or AT-063/AT-066.

---

## 5. Carry-forward and WP re-entry: mandatory process

### 5.1 Extend the existing process; do not bypass it

Use the existing:
- `Implementation/AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md`;
- `Implementation/AT_Review_and_Carry-Forwards/SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md`;
- `Implementation/V5/WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md`;
- `Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md`;
- `Implementation/V5/IMPLEMENTATION_SEQUENCE.md`;
- applicable WP cards, feature files, acceptance inventory and decision tracker.

Do not create a second competing carry-forward register. Add a clearly separated stakeholder/competitor reconciliation section to the existing register and, if needed, a linked assessment document under `Implementation/AT_Review_and_Carry-Forwards/`.

Use local carry-forward task IDs such as `CF-SC-01` onward only if the register's current ID convention and owner approve them. These are process-local identifiers, not new `FR-*`, `NFR-*`, `AT-*` or `DOM-*` identifiers. Do not renumber existing CF-EG items. Keep AT-084–AT-090 as the canonical scenario identifiers proposed in the external PRS/QA set.

### 5.2 Required disposition record for every task

For each proposed carry-forward, record:
- local carry-forward ID and source finding;
- exact existing PRS requirement(s), SDD sections, AT/NAT and QA card;
- primary WP and supporting WPs;
- classification: implementation gap, implementation elaboration, planned scope, deliberate boundary or genuinely new scope;
- accepted / deferred / rejected disposition, with rationale;
- owner and reviewer roles (named persons only where confirmed);
- impact on the current WP exit and next serial WP;
- implementation treatment and interim restrictions;
- schema/API/migration/tenant/security implications;
- required negative cases and acceptance evidence;
- due WP/gate and re-entry/closure condition;
- decision or approval dependency, if any.

A task is not accepted merely because it appears in the external documents or an updated feature file.

### 5.3 Re-entry gate for already-closed WPs

The external additions reach backwards into WP-V5-01 and WP-V5-04. The existing serial-WP process does not authorise silent reopening. Before code changes for AT-084/085 or AT-086/087:

1. Verify the active WP-01/WP-04 exit records and current serial WP.
2. Prepare an impact note identifying why the issue was not covered by the accepted exit, whether it is a defect against an existing requirement or a new elaboration, and which downstream WPs are affected.
3. Obtain an explicit owner decision choosing one of:
   - reopen the prior WP under a controlled re-entry with a new candidate and fresh exit evidence;
   - accept a separately named follow-on/carry-forward implementation slice with preserved primary ownership and explicit gate/regression obligations; or
   - defer/reject the change with a recorded rationale and interim limitation.
4. Record the decision in the existing carry-forward register and decision tracker before implementation.
5. Define whether the next serial WP is held, may continue on unaffected scope, or must wait. The agent must not decide this unilaterally.
6. Re-run relevant predecessor and downstream regression on the new integrated candidate. Evidence from the historic WP candidate cannot be combined with new code as if it were one candidate.
7. Keep the original WP exit record immutable. A re-entry produces a new candidate, evidence manifest, independent review and owner decision.

If owner approval is not available, stop before changing code or canonical ownership. Continue only with non-mutating analysis and a proposed carry-forward record.

### 5.4 Proposed routing for carry-forward register additions

The agent should prepare (not silently self-approve) entries for:
- AT-084 and AT-085 → WP-V5-01 re-entry/follow-on decision;
- AT-086 and AT-087 → WP-V5-04 re-entry/follow-on decision;
- AT-088 → WP-V5-07, with WP-V5-08 reliability/security support;
- AT-089 and AT-090 → WP-V5-06;
- AT-077 input application → WP-V5-06, preserving WP-V5-03 attribution and WP-V5-04 assurance dependencies.

Also record the boundary-only dispositions:
- broad self-service connector registry, credential broker, connector marketplace and third-party installation lifecycle are later/new scope, not implied by AT-088;
- marketplace matching, negotiation, offers, commissions, payments, settlement and disputes are new transactional scope and must not be implemented as projections;
- ZGFT or other framework alignment/certification must never be inferred from evidence completeness or a requirement checklist;
- the full buyer workflow is later unless the Product Owner explicitly promotes it to the pilot;
- two-lender comparison is not automatically pilot scope.

---

## 6. Exact treatment of `Latest-Remediation.txt`

The original `Latest-Remediation.txt` is **not adequate as an implementation manifest**. It contains malformed paths, omits changed/new files, and mixes file paths with directories. Use the corrected companion manifest `Latest-Remediation-v1.1.txt` as the authoritative navigation index for this reconciliation. The manifest enumerates every non-identical or external-only file found by comparing the nested change-set `Prototype/` subtree with the active repository root in this supplied ZIP snapshot.

Path conventions:
- `SOURCE` is relative to `Prototype-V5-Stakeholder-Competitor-Reconciled/Prototype/`.
- `ACTIVE DESTINATION` is relative to the active repository root `Prototype/` (the root-level repository in the supplied archive), **not** relative to the nested change-set directory.
- `ADD` means the source exists only in the change-set; `DIFF` means both files exist and differ. `SAME` files are not listed because they require no reconciliation.
- Hashes in the companion manifest are SHA-256 hashes of the exact files in this snapshot, not Git object IDs.

The corrected manifest identifies 26 changed or new paths. Important exceptions:
- `package.json` is a diff, but the change-set removes the active `verify:v5:wp04-scope` script. Do not apply that deletion by wholesale replacement. Preserve the active script unless a separate dependency/CI analysis proves the removal is intentional and owner-approved.
- `.github/workflows/ci.yml` is external-only. Review it as a proposed workflow addition; do not install it without comparing triggers, permissions, secrets, required checks, concurrency, environments and existing repository workflows.
- `STAKEHOLDER_AND_COMPETITOR_SCOPE_RECONCILIATION.md` and `V5_EVIDENCE_AND_REQUIREMENT_RECONCILIATION_CODEBASE_REVIEW.md` are new review/planning documents, not authority to alter baseline requirements by themselves.
- Migrations `0091` and `0092` and the new API test are external-only. They must be reviewed against the active migration chain and repository contracts before adoption.
- The active repository already has `apps/api/src/__tests__/activity-scope.postgres.integration.test.ts`; the change-set modifies it. Do not confuse it with the malformed `_test_` path in the original list.

The agent must not create files or directories to satisfy malformed paths. For each manifest row, record semantic diff, dependencies, decision (`merge`, `add`, `reject`, `defer`, or `no-op`), reviewer and resulting hash in the applied-change manifest.
---

## 7. File-by-file reconciliation instructions

### 7.1 Core specifications and traceability

**PRS (`02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md`)**
- Inspect the external changes around FR-OPS-007, AT-077 and AT-084–AT-090.
- Preserve all existing requirement IDs and priorities unless an owner-approved baseline change explicitly changes them.
- Do not infer that every proposed AT is already approved product scope. Record draft/approval state accurately.
- Confirm each new AT has one primary WP, one QA card and at least one exact requirement mapping.

**SDD (`03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md`)**
- Reconcile persistence, commands/events, API contracts, tenant keys, authority, exact-version evidence, migrations and WP ownership.
- No duplicate canonical stakeholder schemas.
- Check whether AT-086 requires an acquisition-event model absent from migrations and whether the external SDD actually specifies it sufficiently. If not, raise a design decision before implementation.
- Check effective-state evaluation and freshness semantics; do not implement a single global status shortcut.
- Check the `outbox-worker` delivery contract against real dispatch, retries, idempotency and dead-letter semantics.

**Master traceability matrix (`04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.md`) and implementation traceability**
- Reconcile PRS → SDD → WP → AT/NAT → QA feature → code/migration → evidence.
- Preserve the existing primary ownership of AT-016 and other existing scenarios.
- Check that AT-077 remains linked to the typed input-application lifecycle and that AT-084–AT-090 map to the intended requirements and cards.
- Check all changed route, table, command/event and section references against the active SDD. Do not accept a traceability row simply because it was copied from the external version.

### 7.2 WP cards

- **WP-V5-01:** AT-084 and AT-085; account/profile binding and effective-dated authority. Check impacts on WP-V5-02 consumers. No new tenant or legal entity as an onboarding side effect.
- **WP-V5-04:** AT-086 and AT-087; acquisition lifecycle and scoped authority. Preserve CF-EG-01–06 and CF-EG-09. Re-entry decision required if WP-V5-04 is closed.
- **WP-V5-06:** AT-077, AT-089 and AT-090; input application, requirement comparison and buyer instruction workflow. Avoid duplicating canonical procurement/inventory/production/finance records.
- **WP-V5-07:** AT-088; reliable institutional delivery around already specified projection/package/provider workflows. Do not claim the entire exchange model was absent.
- **WP-V5-08:** support AT-088 reliability, security, observability, recovery and NFR evidence; do not take over WP-V5-07 primary workflow ownership.

### 7.3 Acceptance inventory and Gherkin

Expected feature additions/updates in the external set:
- `b01_acceptance.feature` — AT-084;
- `b03_acceptance.feature` — AT-085;
- `e01_acceptance.feature` — AT-086 and AT-087;
- `f01_acceptance.feature` — AT-090;
- `o01_acceptance.feature` — AT-077;
- `p01_acceptance.feature` — AT-089 (retain AT-048);
- `x01_acceptance.feature` — AT-088.

The external inventory declares AT-084–AT-090 as `NOT_IMPLEMENTED` and `NOT_EXECUTABLE`. Preserve that state unless fresh evidence justifies a change. Do not infer that adding Gherkin makes a scenario executable. The external feature files may lack step definitions and operational fixtures; verify this in the active repository.

Validate:
- JSON parses;
- each AT ID is unique and has one primary owner/card;
- each scenario's feature path exists;
- requirement and NFR tags match the PRS;
- step definitions exist and match the actual runner profile;
- the V5 acceptance inventory generator/validator accepts the inventory;
- no scenario is marked passed without candidate-bound execution evidence.

### 7.4 Package and CI workflow changes

- Compare the external `package.json` change semantically. The supplied change-set removes the active `verify:v5:wp04-scope` script. This deletion is not authorised by the reconciliation and must not be copied unless the implementation agent proves it is superseded and the owner approves the change. Preserve all existing scripts and lockfile consistency.
- Review the external-only `.github/workflows/ci.yml` as a proposed workflow, not a ready-to-install replacement. Compare with the active workflow(s), required branch protections, token permissions, secrets, environment protections, concurrency/cancellation, artifact retention, workflow dispatch/push/PR triggers, and candidate-bound evidence conventions. Add or adapt only after CI owner review.

### 7.5 Input-application API and migrations

Apply the API/repository/migration/test slice as a focused WP-V5-06 change, after confirming the re-entry/carry-forward disposition and migration design.

Required technical review:
- source input issue and stock lot/item existence and tenant scope;
- production cycle, crop/stage and plot references;
- quantity and units, treated area and units, method, applying person and recording actor;
- exact evidence-version references and authorisation;
- append-only revision/correction semantics;
- event idempotency and duplicate retry behavior;
- quantity reconciliation against the issued amount and stock movements;
- tenant-scoped foreign keys and cross-tenant negative tests;
- no stock decrement or verified status merely because an application record was created;
- migration replay from a clean database and upgrade from the actual active baseline.

The external implementation's UUID references are not sufficient as a final integrity model if canonical source records exist or are required. Resolve the canonical foreign-key/source-record contract before claiming completion.

---

## 8. Required execution sequence

Follow the active repository's serial WP governance. This sequence is a reconciliation order, not permission to run WPs in parallel.

### Stage 0 — Read-only baseline and compatibility assessment
- Establish active `HEAD`, branch, worktree state and current WP. If working from this ZIP snapshot, first obtain the actual Git checkout; this archive itself contains no `.git` metadata.
- Reconcile WP status from signed exit decisions and current process-status documents, not stale carry-forward prose.
- Inspect current process documents, carry-forward register and exact WP-01/WP-04 closeout evidence.
- Generate the corrected `Latest-Remediation.txt` path map.
- Produce a file-level semantic diff and compatibility disposition.
- Stop before code changes.

**Exit:** owner/reviewer can see exactly what is proposed, what is already present, what conflicts, and which WPs require re-entry.

### Stage 1 — Carry-forward and re-entry decision
- Draft the stakeholder/competitor carry-forward assessment and register updates.
- Resolve WP-01 and WP-04 re-entry/follow-on decisions.
- Disposition existing CF-EG-01–06 and CF-EG-09 interactions; do not treat the proposed CF-EG assessment as approved by silence.
- Confirm AT-084–AT-090 ownership and approval state.
- Confirm whether two-lender comparison or buyer requirements are pilot-critical.

**Exit:** explicit owner disposition and updated controlled carry-forward register. No implementation before this exit for backtracked WPs.

### Stage 2 — Resolve the next serial WP-V5-05 gate
- WP-V5-05 is the next serial package in the supplied current status baseline; do not skip it.
- Reconcile its own scope, prerequisites, expected-red evidence, start gate and implementation sequence under the existing governance model.
- Decide explicitly whether the proposed WP-V5-01/WP-V5-04 follow-on items hold WP-V5-05, can be scheduled as controlled follow-ons without violating serial execution, or require predecessor re-entry before WP-V5-05 starts. Only the owner/governance authority may decide.
- Do not begin WP-V5-06 implementation before WP-V5-05 development exit is accepted and its predecessor dependency is cleared.

**Exit:** WP-V5-05 start/exit disposition is explicit and evidence-backed; serial order is preserved.

### Stage 3 — Authorised predecessor re-entry/follow-on work (only as approved)
- If owner-approved re-entry is selected, implement AT-084/085 under WP-V5-01 or AT-086/087 under WP-V5-04 using new candidates and the existing closeout process. Execute one WP at a time and respect the approved serial/re-entry ordering.
- If a follow-on slice is selected instead, preserve the original primary WP ownership, name its delivery gate, define regression obligations, and record whether it blocks any successor WP.
- For WP-V5-04, resolve effective evidence-state and claim/use/date assessment semantics; exact-version acquisition, provenance, quarantine, digest and upload lifecycle; scoped authority; and the distinction between field observation and independent verifier assurance.
- Do not implement these changes without the required owner disposition. If deferred, record interim restrictions and the due gate.

**Exit:** each authorised predecessor item has a recorded accepted/deferred/rejected disposition and, if implemented, new candidate-bound evidence and review.

### Stage 4 — WP-V5-06 input application and stakeholder requirements
- Start only after WP-V5-05 exit and any required predecessor re-entry/follow-on gate is cleared.
- Implement the typed input-application lifecycle and complete AT-077, after resolving canonical input issue, stock lot/item, production cycle and plot relationships.
- Implement AT-089 over canonical records and versioned stakeholder criteria.
- Implement AT-090 only if approved for this delivery slice; otherwise retain a properly owned/deferred contract.
- Ensure source records, foreign keys, quantity reconciliation, human confirmation and exact evidence references are enforced.
- Update WP-V5-06 evidence and acceptance artifacts.

### Stage 5 — WP-V5-07 and WP-V5-08 in serial order
- WP-V5-07 follows accepted WP-V5-06 exit. Implement AT-088 dispatch/retry/idempotency/dead-letter/telemetry/revocation/acknowledgement and the provider-tenant workflow for AT-016 under CF-EG-09.
- Preserve AT-016 primary acceptance ownership in WP-V5-04; once WP-V5-07 delivers its implementation slice, reopen the integrated AT-016 acceptance under the approved process.
- WP-V5-08 follows WP-V5-07 in serial order and supplies cross-cutting security, privacy, reliability, observability, recovery, performance and NFR acceptance. It must not take over WP-V5-07 primary exchange ownership.
- Verify real source-tenant projections and recipient isolation, not fixed responses or route-only dry runs.

### Stage 6 — Integrated reconciliation and closure
- Re-run all affected predecessor, current and downstream regression on one exact integrated candidate.
- Update PRS/SDD/traceability/WP cards/inventory/features/manifest as a consistent set.
- Produce an independent review and owner decision for each re-entered or affected WP.
- Record any remaining deferred decision, owner, due gate and activation restriction.
- Do not equate Phase 2 engineering progress with pilot or production activation approval.

---

## 9. Scope boundaries and non-goals

The following are not authorised by this reconciliation alone:

1. A broad connector marketplace, self-service connector registry, credential broker or third-party app installation ecosystem.
2. Marketplace transactions: matching, negotiation, offers, commissions, payments, settlement or disputes.
3. Lending, underwriting, credit scoring, lender approval prediction or financing decisions.
4. Legal, taxonomy or sustainability certification; in particular, a checklist or evidence pack does not establish ZGFT alignment.
5. Automatic acceptance of buyer instructions or AI/OCR-extracted criteria as binding.
6. Live external disclosure, provider activation or production integrations without the relevant release and partner approvals.
7. New stakeholder-specific canonical copies of enterprise or evidence records.

These require explicit product scope, design, legal/security/commercial review and a controlled SDD/WP change before implementation.

---

## 10. Validation and evidence requirements

The external review reports syntax-only checks passed for changed TypeScript files, while full API typecheck/tests, workflow-routing checks and PostgreSQL migration replay were blocked in that environment. These are not acceptance results.

The implementation agent must independently run the current repository's required toolchain and record:
- exact commit SHA and Git tree;
- Node/runtime/package-manager versions required by the active repository;
- dependency installation and lockfile integrity;
- typecheck, lint and unit tests;
- PostgreSQL migration replay from clean and supported upgrade baselines;
- API/database integration tests;
- tenant-isolation, authority, idempotency, negative-path and append-only history tests;
- Cucumber scenarios and step-definition coverage;
- browser/UI tests where a user-facing workspace is required;
- migration IDs and checksums;
- fixture and environment versions;
- raw logs, exit codes, test counts, skips and artifact hashes;
- independent reviewer identity/context and owner exit decision.

If a check cannot run, mark it blocked with the exact reason. Do not convert a blocked check into a pass or substitute syntax parsing for typecheck/integration testing.

---

## 11. Required agent deliverables

The agent must return:

1. **Baseline report:** active repository SHA/branch/worktree and current WP/gate state, with evidence references.
2. **Corrected remediation path map:** all 26 changed/new paths from `Latest-Remediation-v1.1.txt` mapped to real source and active destination paths, with SHA-256 and apply/reject/defer disposition. Include the package-script deletion and external CI workflow as explicit review items.
3. **Compatibility matrix:** each finding classified as already specified, partially implemented, implementation gap, implementation elaboration, deliberate boundary or new scope.
4. **Carry-forward proposal:** entries for AT-077 and AT-084–AT-090, including exact existing requirements, owner, reviewer, gate and re-entry impact.
5. **WP re-entry decision request:** specifically for WP-V5-01 and WP-V5-04, plus an explicit WP-V5-05 next-serial/start-gate disposition and whether predecessor follow-ons hold or may be scheduled around it.
6. **Reconciled implementation plan:** exact ordered tasks and dependencies; no parallel-WP bypass.
7. **Applied-change manifest:** files changed, reason, old/new hashes, tests and traceability links.
8. **Validation report:** actual checks and results, including blocked checks and limitations.
9. **Stop/approval register:** unresolved owner, architecture, security, legal, partner and product decisions.

The agent must not report completion if only documents were updated while the required code, migrations, tests or approvals remain outstanding.

---

## 12. Final decision

The recommended path is **hybrid, not direct copy**:

- use the external reconciliation reports to identify and explain the gaps;
- use the external code and documentation changes as candidate implementations and examples;
- use the active repository's process and approved evidence as the governing baseline;
- reconcile every change against canonical requirements, ownership, WP closure and traceability;
- add backtracking work through the existing carry-forward and controlled re-entry process;
- apply only the changes that survive this review.

The central risk is not that the proposed features are inherently incompatible. Most map to existing V5 requirement families and canonical models. The risk is uncontrolled baseline drift: copying changes into already-closed WPs, accepting stale or malformed paths, changing ownership, and treating specification additions as tested implementation. The carry-forward and re-entry controls above are mandatory to prevent that.
