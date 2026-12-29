# Symphony V5 — Evidence Lifecycle and Stakeholder Requirement Reconciliation Review

**Review date:** 28 December 2026  
**Baseline inspected:** supplied `Prototype.zip`, legacy `src/`, V5 API/domain/database code, migrations, BRD/PRS/SDD v2.0 draft and WP-V5-00–08 implementation plan.  
**Status:** Codebase review and proposed remediation routing; not a formal QA acceptance or owner approval.

## 1. Executive findings

1. The legacy prototype contains a coherent *effective evidence state* evaluator and a visibly separated verifier assignment/finding journey. V5 has implemented important evidence primitives—immutable versions, evidence support/admission records, provenance/derivation, custody/integrity, attestations, verifier authority/assurance policy and append-only discrepancies—but does not yet reproduce the complete legacy effective-state lifecycle as one claim/evidence assessment model.
2. V5 persistence includes verification-assignment and finding tables, but the inspected V5 evidence API does not expose the complete assign → submit finding → evaluate assurance/promote lifecycle. A read-only verified-finding projection is present. Assignment and finding tables existing in the database is not proof that the workflow is implemented.
3. The legacy PFI journey demonstrates a lender A/B comparison against the same enterprise evidence. It uses static fixtures and rules in `data/destinations.json`, `src/engine/data.ts` and `src/engine/evaluate.ts`; it is a conceptual and UX proof, not a live lender integration.
4. V5 specifies a requirement catalogue and applicability workflow (`FR-CMP-001`–`FR-CMP-007`, `AT-048`) and a lender evidence request/dossier (`FR-EXT-006`, `AT-074`), but the inspected V5 code and migrations do not yet implement a stakeholder requirement-set/evidence-gap comparison engine or a corresponding screen. `AT-074` is assigned to WP-V5-07 and is P2/outside the initial pilot journeys/KPIs.
5. V5 specifies buyer profiles and versioned product specifications (`FR-EXT-001`, `AT-072`) but the inspected codebase has no buyer-specification extraction pipeline and no production/quality discrepancy evaluator. The buyer/off-taker workflow belongs primarily to WP-V5-06.
6. A first-class typed `input_application` activity slice has been added to the supplied working codebase and WP-V5-06 design/acceptance documentation. It is a typed activity, not an inference from an input issue. The slice is not yet a complete operational workflow: canonical input-issue, inventory-lot/item and production-cycle foreign keys must be added when those WP-V5-06 source tables are implemented.

## 2. Evidence lifecycle: legacy-to-V5 reconciliation

### 2.1 Legacy behaviour found

The legacy engine (`src/engine/evaluate.ts`) computes an effective evidence state from the evidence item, active disputes and `valid_until` date:

- `none`: no evidence item exists;
- `asserted`: the responsible party has declared the information;
- `supported`: supporting documentation or corroboration exists;
- `verified`: an applicable verification process has produced a finding;
- `disputed`: an open dispute exists for the evidence type;
- `stale`: the evidence validity date has passed.

The evaluator treats disputed/stale evidence as an exception rather than satisfied evidence. The PFI requirements evaluator then compares the effective level with the requirement's minimum level and produces satisfied, unresolved, exception, not-applicable and assessment-time outcomes.

`src/components/journeys/vvb/VvbJourney.tsx` separates assignment from a verifier's finding and the later evidence-state effect. The existence of an assignment is not a verification result. The field-agent journey has a separate `record_agent_observation` action, and `addEvidence` explicitly prevents an observation alone from promoting evidence. However, the same `FieldAgentJourney.tsx` also exposes `mark_verified`; `data/roles.json` permits that action for `field_agent`, and `markVerified()` only checks that the actor is not the original supplier (plus a governance sign-off rule). It does not require a verification assignment, a submitted finding, a scoped mandate or an independent verifier. Therefore the legacy UI distinguishes observation from the VVB workflow, but it also has a direct field-agent verification path. That path can only safely mean a bounded field/internal verification with an explicit limitation; it must not be represented as independent VVB verification. The V5 target should preserve the separation and make assurance class explicit.

### 2.2 V5 coverage

| Legacy capability | V5 evidence found | Assessment | Primary WP |
|---|---|---|---|
| No evidence / `none` | Absence of a relevant evidence item can be detected by a query; there is no persisted `none` status. | Partially represented by absence, not an explicit effective-state value. | WP-V5-04 |
| `asserted` | Evidence versions retain supplier/actor and origin/stage information; evidence acquisition and attestation records exist. | The assertion/source concept exists, but no single effective-state resolver maps every evidence version to `asserted`. | WP-V5-04 |
| `supported` | `evidence_support_items`, `evidence_relationships` and `evidence_requirement_links` exist in the foundational schema; derivation and provenance records exist. | Supporting material and rudimentary requirement links can be represented, but the model still needs explicit claim-to-evidence relationship semantics, source dependency, sufficiency and an evaluator that uses those links. | WP-V5-04; domain inputs WP-V5-06 |
| `verified` | `verification_assignments`, `verification_findings`, finding attribution and assurance-policy records exist. Read-only verified-finding projections exist. | The data foundation exists, but the inspected V5 API does not provide the full assignment/finding write workflow or a complete promotion/effective-state evaluator. An attestation is not a verifier finding. | WP-V5-04; external provider exchange WP-V5-07 |
| `disputed` | Evidence dispute and discrepancy records/events exist; V5 APIs can open and append discrepancy-resolution events. | Dispute history is represented, but a general effective status for every claim/evidence use must be resolved and surfaced consistently. | WP-V5-04 |
| `stale` | Retention controls and version history exist. No evidence freshness/validity resolver equivalent to legacy `valid_until` was found in the inspected V5 evidence code. | Missing as a first-class effective state. Retention expiry is not the same thing as evidence becoming stale for a particular assessment. | WP-V5-04; consuming view WP-V5-07 |
| Versions and correction history | Immutable evidence versions and correction links exist. | Strongly represented. Historical findings must remain bound to the exact version assessed. | WP-V5-04 |
| Verification assignment and findings | Foundational tables exist; read-side verified-finding projection exists. | Write lifecycle and promotion semantics are incomplete in the inspected API. | WP-V5-04; WP-V5-07 for provider-tenant exchange |
| Provenance, custody and integrity | Derivation records, custody/integrity structures, object integrity checks and export metadata exist. | Substantial implementation foundation. Integrity must not be described as proof of factual truth. | WP-V5-04; platform proof WP-V5-08 |
| Limitations and event history | Discrepancy events, verifier mandates, assurance policy and attestation history preserve important context. | Some limitations are recorded, but the claim-level assurance profile and complete residual-uncertainty presentation remain carry-forward work. | WP-V5-04; recipient presentation WP-V5-07 |

### 2.3 Required disposition

The V5 evidence model should preserve the legacy state vocabulary as an *effective assessment projection*, not force every item into one simplistic mutable status column. At minimum, the effective result should be computed for a specific claim, evidence version, intended use, assessment time and criteria/policy version.

- `none` means no qualifying evidence is available for the requirement/use; it is not a statement that the enterprise has no underlying asset or activity.
- `asserted` means a claim has been recorded by an identified source, without sufficient support for the requested use.
- `supported` means one or more supporting sources exist; the relationship, source dependency and sufficiency still matter.
- `verified` must identify the exact version, verifier, authority, scope, method, criteria, time and limitations. Internal cooperative verification and independent external verification remain distinct.
- `disputed` is an active challenge state. It must not erase the original assertion or verifier finding.
- `stale` is relative to the requirement/use and the applicable freshness rule; it is not synonymous with retention expiry or deletion eligibility.

This work is already anticipated by `CF-EG-01`–`CF-EG-06` in the Evidence Governance and Institutional Confidence Carry-Forward Assessment. WP-V5-04 is the primary owner. WP-V5-07 owns how the resulting assurance profile and limitations are presented in institutional packages. WP-V5-08 owns cross-cutting proof of auditability, integrity, security and resilience.

**Current WP-V5-04 gate qualification:** the closeout record reports nine executable primary scenarios passing, with AT-016 deferred to WP-V5-07 under CF-EG-09; the evidence-governance carry-forward tasks remain subject to architecture/QA review. This review therefore does not call the full legacy lifecycle accepted in V5.

## 3. Stakeholder requirement reconciliation

### 3.1 Lender requirement comparison

**Legacy implementation found:**

- `src/components/journeys/pfi/PfiJourney.tsx` calculates `evaluationA` and `evaluationB`, permits switching between Lender A and Lender B, and presents a requirement-by-requirement view with met/open/exception states.
- `src/engine/evaluate.ts` checks requirement applicability, evidence/evidence-count rules, fit rules and assessment-time rules. It uses the effective evidence state described above.
- `data/destinations.json` supplies the lender requirements; `data/cases.json` and `data/verification_seed.json` supply the enterprise and verification fixtures.

This is the right conceptual interaction: the same enterprise record is evaluated against two different requirement sets, and the screen makes the differences visible. It is not dynamic lender integration; the destination requirements and case evidence are seeded/static.

**V5 implementation found:**

- PRS `FR-CMP-001`–`FR-CMP-007` define a requirement catalogue, applicability, obligation/submission lifecycle, categories, findings and authority guard. `AT-048` tests catalogue source/applicability preservation.
- WP-V5-06 owns those catalogue and applicability requirements.
- PRS `FR-EXT-006` and `AT-074` define lender evidence requests, dossiers, questions, responses and lender decision-status capture. WP-V5-07 owns this workflow.
- `FR-EXT-006`/`AT-074` are P2 and outside the initial pilot journeys/KPIs.
- A foundational `evidence_requirement_links` table exists in migration 0005, but no implemented requirement-set repository, lender-specific evidence-gap evaluator, populated requirement-to-enterprise matching service, multi-lender comparison endpoint or comparison screen was found in the inspected V5 code/migrations.

**Finding:** V5 has the specification foundations but does not currently reproduce the legacy lender A/B comparison. A requirement catalogue and a lender dossier are not, by themselves, a comparison engine.

**Recommended routing:**

1. **WP-V5-06 — primary catalogue and requirement-to-enterprise comparison foundation:** use `FR-CMP-001`–`FR-CMP-007` and `AT-048` to provide source-versioned requirement sets, applicability, mappings to enterprise data/evidence and per-requirement outcomes. A pilot comparison slice should allow the same enterprise to be evaluated against at least two distinct lender requirement sets without creating a loan application or predicting a lending decision.
2. **WP-V5-07 — lender-facing request/dossier and controlled exchange:** retain `FR-EXT-006`/`AT-074` for formal lender requests, dossier assembly, questions, responses and lender decision status. If multi-lender comparison is required in the pilot, the owner must explicitly approve a P0/pilot slice; the current P2 designation does not authorize silently treating the full lender workflow as pilot scope.
3. **WP-V5-04 — evidence assurance input:** supply exact evidence versions, assurance status, limitations, disputes and freshness to the requirement evaluator. Do not count an asserted or disputed record as verified merely because a field is populated.

A comparison screen should show, per lender and per requirement: requirement text and source/version, applicability, required evidence/value, enterprise value or evidence available, assurance state, gap/exception reason, responsible action and last-updated date. It should not collapse these into a credit score or lender approval prediction.

### 3.2 Off-taker production and quality instructions

**V5 specification found:**

- PRS `FR-EXT-001` defines buyer/off-taker profiles and versioned product specifications; `FR-OPS-007` defines crop plans/cycles and field activity; `FR-OPS-008` defines harvest, grading, drying, storage, lot/batch, quality samples and traceability.
- `AT-072` tests the buyer order/delivery/acceptance/settlement lifecycle and that a buyer discussion or indicative price is not treated as a binding contract.
- WP-V5-06 owns `FR-EXT-001`, `FR-OPS-007`, `FR-OPS-008` and AT-072/AT-077.

**Codebase finding:** no buyer product-specification persistence/API, document extraction/OCR pipeline, structured off-taker instruction parser, or rule-based comparison of a buyer's production/quality requirements with an enterprise's plans, field records or quality samples was found in the inspected V5 code/migrations.

**Finding:** V5 specifies product specifications and commercial lifecycle events, but does not yet specify or implement how instructions in a buyer document become structured requirements and actionable discrepancy flags. AT-072 currently proves order/delivery/acceptance/settlement separation, not production-plan or quality-spec conformance.

**Recommended WP-V5-06 workflow:**

1. Preserve the original buyer instruction/specification document as a versioned source object.
2. Capture or extract individual requirements into structured, typed criteria: commodity/variety, planting/production window, target quantity, delivery period, quality grade, measurable thresholds, sampling/inspection method, packaging and any other requirement actually stated by that buyer.
3. Retain the source document version, page/section/paragraph, extraction method, extraction confidence, effective dates, buyer/product identity and human confirmation. AI/OCR extraction, if introduced, must be a draft for human review—not an authoritative specification by itself.
4. Compare the versioned criteria with the enterprise's production plan and forecast before planting; then compare actual activity, harvest lots and quality samples as the season progresses.
5. Flag distinct outcomes: missing information, not assessed, at risk, forecast shortfall, plan mismatch, sample non-conformance, expired/changed specification, or awaiting verification. Each flag must identify the exact requirement, source passage, enterprise record/value, unit conversion, variance and action owner.
6. Preserve the difference between an enterprise self-reported production/quality record, a platform validation, buyer inspection and independent laboratory/third-party verification.

WP-V5-06 is primary for structured buyer requirements, crop/production planning, quality sample comparison and discrepancy/action workflow. WP-V5-04 is supporting for source provenance, evidence assurance and contradictions. WP-V5-07 supports permissioned exchange of relevant source-generated information with external buyers where the controlled-exchange boundary applies.

## 4. First-class input application remediation

A typed `input_application` activity slice, including append-only structured corrections, has been added to the supplied working codebase:

- `apps/api/src/routes/activities.ts`: typed request schema; an input application requires structured details and cannot masquerade as a generic field activity.
- `apps/api/src/activity-repository.ts`: typed activity discriminator, `InputApplicationRecorded`/`InputApplicationRevised` events, structured detail write/read and quantity/unit retained in the activity revision history; structured corrections are retained in `activity_input_application_revisions`.
- `migrations/0091_wp_v5_06_input_application_activity.sql` and `0092_wp_v5_06_input_application_revisions.sql`: typed activity/detail, append-only structured corrections, tenant RLS, typed-event/detail consistency and same-tenant supporting-evidence-version checks.
- `apps/api/src/__tests__/activity-input-schema.test.ts` and the WP-V5-03 activity PostgreSQL integration test: schema cases, database/API round-trip and structured correction-history cases were added.
- The O01 Gherkin AT-077 scenario, V5 acceptance inventory, master traceability matrix, PRS and SDD were updated to include input application. AT-077 remains `NOT_EXECUTABLE` because WP-V5-06 step definitions and full operational fixtures do not yet exist.
- PRS `FR-OPS-007` and `AT-077`, SDD §9.7/FR-OPS-007 mapping, WP-V5-06 card and traceability matrix were updated to preserve the distinction.

**Not yet complete:** there is no workspace UI/form for input application yet, and the source operational tables for input issues, inventory lots/items and production cycles are not implemented in this codebase. Migration 0091 therefore stores their UUIDs as references but cannot yet enforce foreign keys or prove that a referenced issue/lot existed or had sufficient quantity. WP-V5-06 must add those foreign keys, source-row checks, quantity reconciliation and a full AT-077 run. The input application remains an asserted operational record unless WP-V5-04's applicable evidence-verification workflow produces a properly scoped finding.

**Ownership:** WP-V5-06 primary; WP-V5-03 provides the already accepted activity attribution/scope foundation; WP-V5-04 owns evidence assurance.

## 5. Work-package finding register

| Finding | Primary WP | Supporting WP(s) | Existing trace / acceptance | Required disposition |
|---|---|---|---|---|
| Effective evidence state does not yet unify none/asserted/supported/verified/disputed/stale for a claim/use/time | WP-V5-04 | WP-V5-07; WP-V5-08 | FR-EVD-001–008; AT-016–018; AT-024; CF-EG-01–06 | Complete claim-level assurance/effective-state projection, freshness rules, exact-version lineage and limitations. |
| Verification assignment → finding → assurance promotion is not exposed as a complete V5 write workflow | WP-V5-04 | WP-V5-07 | FR-EVD-006; AT-016; AT-024; CF-EG-05/09 | Implement assignment, verifier submission/finding, policy evaluation and effective-state update as separate audited steps. Provider tenant exchange remains WP-V5-07. |
| Two-lender requirement/evidence-gap comparison absent from V5 implementation | WP-V5-06 for catalogue/matching; WP-V5-07 for lender request/dossier | WP-V5-04 | FR-CMP-001–007; AT-048; FR-EXT-006; AT-074 | Add pilot comparison slice to WP-V5-06/AT-048 if required for pilot; owner must decide whether any WP-V5-07 P2 slice is promoted to pilot. |
| Buyer document instruction extraction and production/quality discrepancy evaluation absent | WP-V5-06 | WP-V5-04; WP-V5-07 | FR-EXT-001; FR-OPS-007/008; AT-072; AT-077 | Elaborate buyer spec source intake, structured criteria, human confirmation, plan/actual/quality comparisons and flags; extend AT-072/AT-077 acceptance with QA/owner approval. |
| Input application not previously a first-class activity | WP-V5-06 | WP-V5-03; WP-V5-04 | FR-OPS-004/007; AT-077 | Typed activity scaffold added; source FKs, quantity reconciliation and full acceptance remain WP-V5-06 completion obligations. |

## 6. Validation status and limitations

The supplied archive does not include installed workspace dependencies for the API package, and its declared engine requirement is Node `>=26.7.0 <27`; the available runtime in this review container is Node 22.16.0. Consequently, the API TypeScript/Vitest/PostgreSQL integration gates could not be executed here. The code and migration changes are included, and tests have been authored, but they must not be described as passing. The V5 inventory validator and process-document cross-reference check pass; the workflow-routing check cannot run because the `yaml` package is absent. Before accepting the WP-V5-06 slice, run the repository's supported Node 26 toolchain, clean migration replay, API typecheck, focused schema tests, PostgreSQL activity integration test and WP-V5-06 AT-077 gate.

This document distinguishes observed code, current specification, proposed remediation and incomplete implementation. It does not approve policy/legal decisions, promote P2 scope, or declare any WP closed.
