# Symphony Phase and Work-Package Governance and Execution Model

**Document ID:** SYMPHONY-PHASE-WP-GOV-001
**Version:** 1.0 DRAFT
**Date:** 15 December 2026
**Status:** Proposed governance document; requires Product Owner adoption and alignment with the controlled V5 implementation pack.
**Applies to:** Symphony V5 implementation and subsequent Phase 2+ programme plans.
**Related authorities:** BRD v2.0, PRS v2.0, SDD v2.0, Consolidated Decision Register (`SYMPHONY-DEC-001`), V5 Implementation Sequence (`SYMPHONY-V5-SEQ-001`), V5 Developer Handoff README, Owner Implementation Authorisation (`SYMPHONY-AUTH-OVERRIDE-001`), and Process and CI Remediation Plan.

---

## 1. Purpose

This document defines how Symphony programme **Phases** and engineering **Work Packages (WPs)** relate, how V5 work is organised and executed, and how deferred or overridden approvals and decisions must remain visible and be brought to qualified decision-makers.

It establishes two complementary controls:

1. **Programme control:** Phases describe the overall stages, objectives and outcomes of the Symphony programme. Work Packages define the bounded pieces of delivery used to achieve those outcomes.
2. **Decision and approval control:** Development may proceed under an explicit, limited implementation authorisation while strategic, legal, regulatory, privacy, security, commercial, operational, architecture or quantitative decisions await suitably qualified people. The missing decisions are not cancelled, deemed approved or transferred to the developer. They remain tracked and must be escalated and resolved at the appropriate point.

The intention is to allow responsible development to continue without forcing a developer to make decisions outside their competence or authority, and without embedding temporary assumptions so deeply that qualified decision-makers cannot later change them.

## 2. Governing principles

### 2.1 A Phase is not a Work Package

- A **Phase** is a programme-level stage. It describes the broader purpose, outcomes, scope, milestones, dependencies and completion conditions for a period of work.
- A **Work Package** is a delivery-level unit. It defines a specific scope of implementation, its requirements, dependencies, tests, evidence, candidate and acceptance decision.
- Phase numbers and WP identifiers are separate namespaces. Their numbers must never be treated as corresponding.
- The current V5 authority places all nine `WP-V5-00` through `WP-V5-08` packages inside **project Phase 2**. They are not project Phases 2 through 10.
- Future Phase 2+ programme plans may define additional Phases and their own WP sequences. No future phase scope or mapping is implied by the V5 WP numbering.

### 2.2 Implementation authorisation is not approval of the underlying decisions

The Owner Implementation Authorisation (`SYMPHONY-AUTH-OVERRIDE-001`) permits Phase 2 development to proceed without waiting for the listed pre-development sign-offs, pack freeze, legal/policy closure or quantitative NFR thresholds.

For governance purposes, this is a **limited implementation-gate override**. It changes whether the absence of those approvals stops development. It does not:

- cancel the underlying approval or decision requirement;
- convert a draft or unapproved specification into an approved specification;
- make the developer the legal, regulatory, privacy, security, commercial, operational or other specialist decision-maker;
- prove that an interim assumption is legally or operationally sufficient;
- authorise live external disclosure, binding commercial commitments, guarantees, money movement, production provider activation, or pilot/production operation where those activities remain gated; or
- permit unresolved matters to disappear from the decision record.

Where the source authorisation uses the word **overridden**, that wording must be read in the scope of the authorisation: the *stop condition on development* is overridden. The underlying decision, approval, validation or release condition remains open unless it is separately and explicitly closed by the competent authority.

### 2.3 Development under controlled uncertainty

Where a decision is pending, the implementation should preserve the ability to make that decision later. Depending on the issue, this may require:

- configurable rules, thresholds, policy tables and effective dates;
- provider-neutral adapters and replaceable integrations;
- explicit states such as `DRAFT`, `PENDING_VALIDATION`, `INDICATIVE`, `SIMULATED`, `APPROVED` and `ACTIVE` where appropriate;
- synthetic or simulated data and fixtures rather than live personal, financial, legal or partner data;
- versioned policy and configuration, with provenance for the authority that approved a change;
- separation between workflow mechanics and the policy/legal rule applied by the workflow;
- feature flags or activation controls for capabilities awaiting approval;
- explicit validation hooks and records of the evidence needed to move from provisional to approved; and
- tests proving that unapproved or simulated inputs cannot accidentally trigger live commitments or represent themselves as verified facts.

The developer may recommend implementation options and document technical consequences. The developer must not silently choose a substantive policy or professional position merely because development needs a value to proceed.

## 3. Phase and WP hierarchy

The governing hierarchy is:

| Level | Instrument | Responsibility |
|---|---|---|
| Programme | Phase 2+ programme plan | States the phase objective, outcomes, scope, exclusions, milestones, dependencies, external decision needs and phase exit conditions. |
| Product authority | BRD / PRS / SDD | Defines required product behaviour, requirements, domain rules, architecture and constraints. Approval status remains explicit. |
| Delivery sequence | V5 Implementation Sequence | Orders the WPs, identifies QA cards, predecessor dependencies and WP exit focus. |
| Delivery unit | Individual WP card | Defines the WP's owned requirements, implementation scope, scenarios, dependencies, evidence and acceptance criteria. |
| Process control | Process and CI Remediation Plan | Defines test-first execution, Cucumber/BDD, CI routing, evidence, candidate identity and independent review. |
| Decision control | Consolidated Decision Register and this model's deferral tracking rules | Preserves open decisions, approvals, owners, interim treatment, escalation and closure evidence. |
| Proof | Code, tests, manifests, logs, reviews and decision records | Demonstrates what was implemented, tested, accepted and authorised. |

A Phase plan must not duplicate the detailed content of every WP. It should explain why the WPs are needed and how their accepted outputs combine to satisfy the Phase outcome. Each WP card should refer to the applicable Phase plan and governance/process documents.

## 4. Current V5 mapping: project Phase 2 and its nine WPs

### 4.1 Programme-level definition

**Project Phase 2: Symphony V5 platform development.**

The Phase 2 programme is the overall effort to implement the V5 platform capability described by the controlled BRD, PRS, SDD and downstream implementation pack. Its delivery is divided into nine serial work packages. The Phase 2 outcome is not achieved merely because code has been written or individual tasks are marked complete. It requires accepted WP candidates, resolution or formal disposition of applicable deferred decisions, and an integrated V5 release candidate that passes the required cross-WP acceptance and release controls.

### 4.2 WP-level map

| Order | Work Package | Primary QA cards | Predecessor dependencies | Delivery focus |
|---:|---|---|---|---|
| 1 | `WP-V5-00` — Architecture and tenant foundation | A01 | None | Domain boundaries, tenant invariants, command/event contracts, schema conventions, audit and trace gate. |
| 2 | `WP-V5-01` — Person, membership and legal-form identity | B01; B02; B03 | WP-V5-00 | Person identity, member operating profile, membership, legal-form onboarding and authority relationships. |
| 3 | `WP-V5-02` — Sites, land authority and project geography | C01; C02; C05 | WP-V5-00; WP-V5-01 | Sites/areas, land-use authority, project geography/lifecycle, overlap review and DOM-010 eligibility implementation. |
| 4 | `WP-V5-03` — Assignment, contribution scope and activity attribution | C03; C06 | WP-V5-01; WP-V5-02 | Assignments, versioned contribution scope, activity attribution and shared allocation. |
| 5 | `WP-V5-04` — Evidence and assurance | E01 | WP-V5-00; WP-V5-01 | Evidence identity/version, acquisition, provenance, custody, integrity, assurance, correction, retention and export. |
| 6 | `WP-V5-05` — Governance and server-side audio | G01 | WP-V5-01; WP-V5-04 | Legal-form governance, meeting/audio workflow, decisions and policy activation. |
| 7 | `WP-V5-06` — Operations, finance and commercial workflows | O01; F01; P01 | WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05 | Compliance catalogue, operations, finance, planning and buyer/supplier operational workflows. |
| 8 | `WP-V5-07` — Controlled exchange and institutional/provider workflows | X01; F01 (AT-022 support) | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 | Controlled exchange, recipient packages, institutional/provider workflows, affiliation and guarantee-support records. |
| 9 | `WP-V5-08` — Cross-cutting hardening and NFR acceptance | R01 | WP-V5-00 through WP-V5-07 | Cross-cutting security/privacy, offline, reliability, availability, performance, scale, recovery, UX, observability and release gates. |

The above sequence is serial. A WP may start only when its predecessor exit evidence has been accepted and the controlled implementation baseline is maintained. A dependency does not transfer requirement ownership from one WP to another.

### 4.3 WP execution lifecycle

Each WP follows the same governed lifecycle:

1. **Entry and baseline check:** confirm the WP is next in sequence, predecessor exits are accepted, applicable BRD/PRS/SDD versions are identified, and its requirements, QA cards, dependencies and open decision impacts are visible.
2. **Decision-impact review:** identify all open, deferred, overridden, provisional or conditional decisions that affect the WP. Confirm the approved interim treatment and whether any item is a hard blocker for the specific behaviour or activation being implemented.
3. **Behaviour contract:** identify executable Gherkin/Cucumber scenarios, requirement and acceptance IDs, fixtures, test boundaries and the relevant unit/integration/security/browser tests.
4. **Red evidence:** run the required tests before implementation and retain the failing output; where behaviour already exists, use an appropriate mutation or negative-control test.
5. **Implementation:** implement only the WP scope, using configurable/synthetic/provisional treatment where a decision is pending. Record any new assumption or decision dependency immediately.
6. **Green and regression evidence:** execute the required tests, including Cucumber acceptance, applicable integration and security tests, shared regression and predecessor compatibility checks.
7. **Candidate and evidence freeze:** create a clean WP candidate; bind evidence, commands, environment, results, skips and artefact hashes to its exact commit SHA.
8. **Independent review:** obtain a separate review with a recorded disposition and findings. A developer or implementation agent cannot author their own independent acceptance.
9. **WP exit:** accept, reject or return the candidate for correction. Only an accepted WP candidate satisfies the predecessor condition for the next WP.

A WP can be technically accepted while a decision affecting later live activation remains open, provided its acceptance explicitly records the limitation and the implementation has preserved the required controls. A WP must not be represented as fully accepted if a required behaviour, security control or evidence obligation is missing.

## 5. Deferred and overridden decision governance

### 5.1 The central rule: defer the decision, not the record

Every approval, decision or validation requirement that has been overridden for development, deferred, left unresolved, marked `NOT_YET_APPROVED`, or made configurable pending qualified review must remain recorded until it is formally closed or superseded by an authorised decision.

The current `05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md` remains the canonical index of decision identifiers and their source meaning. This document does not replace it and must not create competing aliases for its identifiers. The active policy/legal/commercial/release blockers `PB-01`, `PB-03`–`PB-11`, the outstanding approvals, applicable owner questions/directions, ADR validation needs and NFR approvals must continue to be tracked against their existing identifiers.

`PB-02` is recorded in the current register as closed. It must not be reopened merely because other land-tenure evidence questions remain open under `PB-01`.

### 5.2 Required tracking record

The consolidated decision register should be extended or supplemented by a controlled **Deferred Decision and Approval Tracker**. Each tracked item must contain, at minimum:

| Field | Required content |
|---|---|
| Source identifier | Existing ID such as AUD-006, AUD-001, PB-01, PB-03–PB-11, NFR-AV-001, PERF-001, REC-001, SCALE-001, UX-001, I18N-001, ADR-V5-012, DEC-V5-009 or another canonical source ID. Do not invent a replacement ID. |
| Decision / approval required | The exact question, approval, validation or authority still required. |
| Current status | `OPEN`, `DEFERRED_FOR_DEVELOPMENT`, `INTERIM_TREATMENT_ACTIVE`, `AWAITING_SPECIALIST`, `READY_FOR_DECISION`, `DECISION_REQUIRED_BEFORE_NEXT_WP`, `RELEASE_BLOCKED`, `APPROVED`, `REJECTED`, `SUPERSEDED` or `CLOSED` as applicable. Status meanings must be controlled and not conflated. |
| Why it is pending | Explain that the decision requires a suitably qualified or authorised person, evidence, partner agreement or operational context not presently available. |
| Competence / authority required | The professional discipline or accountable authority needed (for example legal/regulatory counsel, data-protection/privacy specialist, security specialist, qualified architect, finance/commercial lead, operational owner, language/audio specialist, QA/performance specialist, Product Owner or relevant partner). Names may remain unassigned until recruited. |
| Accountable decision owner | The role or organisation that must ultimately approve. Distinguish this from the developer who records and implements the interim treatment. |
| Affected scope | BRD/PRS/SDD requirements, ADRs, QA scenarios, WPs, workflows, data classes, external parties and release activities affected. |
| Interim implementation treatment | Configurable rule, adapter, synthetic input, placeholder, feature flag, provisional state, validation hook or other safe approach used while pending. |
| Reversibility / change impact | How the implementation can be changed when the decision is made; relevant configuration, migration, API, data and user-impact considerations. |
| Risk of proceeding | What could go wrong if the interim treatment is used, and which actions must remain disabled. |
| Resolution trigger / due point | The WP, milestone, Phase 2 exit, or earlier event by which the decision must be escalated or resolved. |
| Evidence required for decision | Laws, policy, partner terms, workload data, threat assessment, user research, measurements, operational procedures or other evidence the qualified decision-maker needs. |
| Decision outcome | Approved option, conditions, rejected options, rationale, effective date and authority. |
| Implementation and verification references | Commit/PR, configuration version, migration, test IDs, evidence manifest and reviewer record demonstrating implementation of the decision. |

If a decision is not yet assigned to a named person, record the required competence and accountable role rather than leaving the owner field blank. “Developer” must not be entered as the decision owner merely because the developer is doing the implementation.

### 5.3 Distinguish types of pending items

The tracker must distinguish at least these categories:

1. **Approval deferred for development:** a formal sign-off is not available, but development is authorised to continue. The sign-off remains outstanding.
2. **Substantive decision awaiting expertise:** the choice itself requires a qualified professional or accountable stakeholder. The developer may prepare options and technical analysis but must not make the final decision.
3. **Policy or legal validation pending:** a configurable workflow or catalogue can be implemented, but the platform must not claim legal sufficiency or enforce an unvalidated rule as authoritative.
4. **External agreement or provider dependency:** simulated or indicative flows can be built, but no binding partner, provider, buyer, supplier, lender or guarantee commitment is implied.
5. **Quantitative acceptance threshold pending:** measurement procedures, fixtures and telemetry can be implemented, but proposed numeric values are not approved pass/fail thresholds.
6. **Release or activation approval pending:** the underlying capability may be implemented and tested synthetically, but live use remains disabled until the authorised release decision is recorded.

### 5.4 Do not confuse statuses

- `RESOLVED` in the decision register means the design disposition has been recorded; it does not by itself prove implementation, legal sufficiency or release approval.
- `APPROVED` must identify what exactly was approved, by whom, under what authority and for which scope.
- `CLOSED` requires the decision outcome and any required implementation/verification evidence. A task being coded or a configuration value being populated is not closure.
- `DEFERRED_FOR_DEVELOPMENT` means the missing approval is not stopping the authorised development scope. It does not mean the requirement is waived permanently.
- `RELEASE_BLOCKED` means the relevant live or operational activity cannot be activated until the required authority has decided and the required evidence is accepted. It does not automatically stop unrelated development.
- `SUPERSEDED` requires a new authorised decision that explicitly references the earlier record; history is retained.

## 6. Escalation and resolution schedule

### 6.1 Continuous escalation during Phase 2

The tracker is live throughout Phase 2. It must be reviewed:

- at the start of every WP;
- during each WP when new information changes risk, design or reversibility;
- before any feature moves from synthetic/configurable operation to live data, provider or external-party use;
- before any legal, financial, privacy, security or commercial representation is made externally; and
- at each WP exit review.

A new issue must be entered when discovered. It must not be held until the end of Phase 2 merely because the general escalation point is Phase 2 completion.

### 6.2 Earlier escalation triggers

Escalate immediately, and treat the affected scope as blocked pending a decision, when:

- implementation would require the developer to choose a legal interpretation, statutory obligation, lawful basis, consent model or other regulated position;
- a security/privacy decision could expose personal, confidential, audio, financial or tenant-isolated information;
- an irreversible or difficult-to-reverse schema, identity, authority, evidence or data-retention decision is required;
- live data, external disclosure, provider activation, money movement, binding buyer/supplier terms, guarantees, borrowing or contractual commitments are proposed;
- a required decision changes the architecture or a core invariant in a way that would invalidate accepted predecessor work;
- the absence of a decision creates a material safety, legal, financial, reputational or operational risk; or
- a WP cannot meet its acceptance criteria without assuming the unresolved matter.

Escalation may block only the affected function, integration, data class or activation path. Other work may continue if it remains within the approved interim boundary.

### 6.3 Phase 2 exit decision summit

At the end of Phase 2, before the integrated V5 release candidate is authorised for pilot or production use, the Product Owner must convene a formal decision/approval review with appropriately qualified personnel and accountable stakeholders.

The review must:

1. reconcile every open/deferred/overridden tracker item against its canonical source identifier;
2. identify the qualified discipline and accountable authority for each decision;
3. provide the recorded options, implementation consequences, risk assessment and evidence gathered during Phase 2;
4. obtain explicit approval, rejection, conditional approval, or a documented decision to keep the relevant capability disabled;
5. map each decision to required specification, configuration, code, migration, test and operational changes;
6. verify that decisions affecting accepted WPs have been implemented and retested on the integrated candidate;
7. retain unresolved items as release blockers or approved scope exclusions, with an accountable owner and a new resolution date; and
8. produce an append-only, reviewer-attributed decision outcome record.

Phase 2 completion does not require every possible future commercial or operational question to be resolved if it is genuinely outside the release scope. It does require every item to have an explicit disposition, accountable owner and release consequence. No unresolved item may silently roll into Phase 3 or production activation.

## 7. Applying the governance to current V5 decision areas

The following examples illustrate how the existing register should be treated. The canonical register remains authoritative for the detailed issue wording.

| Existing source ID / area | Interim development approach | Required decision-maker competence | Escalation / activation rule |
|---|---|---|---|
| AUD-006 — formal multi-role sign-off | Continue the authorised development scope; maintain a list of the required review disciplines and record which approvals remain outstanding. | Product Owner plus qualified architecture, legal/policy, security/privacy, engineering and QA reviewers as applicable. | Obtain formal specification/governance sign-off before the relevant release approval; do not represent the pack as fully approved beforehand. |
| AUD-001 — canonical pack SHA-256 / freeze | Continue against the identified working baseline; record its source/version and every change. Preserve reproducibility and establish the canonical freeze when the authorised baseline is ready. | Product Owner / configuration-management authority and independent reviewer. | Must be resolved for final candidate/release provenance and reproducibility; do not claim the deferred freeze has already occurred. |
| PB-01 — tenure and land-use evidence | Implement configurable authority/evidence types and synthetic cases; do not claim that a type of evidence is legally sufficient. | Zambian land/property/legal specialist and relevant customary/administrative authority where applicable. | Resolve before relying on the relevant evidence for live site/project activation. |
| PB-03 — data protection and privacy | Use synthetic data; implement policy hooks, access controls, consent/notice configuration and retention mechanisms without asserting a final lawful basis. | Data-protection/privacy counsel or qualified specialist and accountable data controller/owner. | Resolve before real personal/audio data processing or external disclosure. |
| PB-04 / DEC-V5-009 — audio provider and governance audio | Build provider-neutral server-side workflow, preserve originals, simulate provider results and retain human review/approval controls. | Privacy/security specialist, audio/language specialist, procurement/hosting authority and governance owner. | Resolve provider, residency, accuracy, cost and language requirements before production transcription/translation or formal reliance on derived outputs. |
| PB-05 — Mucha Greenfield / Chance for Change buyer terms | Model indicative, pending and contracted states; use synthetic commercial terms. | Commercial/legal lead and authorised buyer representatives. | Resolve before binding buyer selection, production commitments or delivery under contract. |
| PB-06 — Kawaida supplier / financing terms | Use configurable supplier/financier profiles and simulated offers; do not treat Kawaida as an off-taker. | Procurement/commercial/finance and legal specialists plus authorised supplier/financier representatives. | Resolve before procurement, asset-finance or financing commitments. |
| PB-07 — cooperative guarantee | Implement workflow and simulated instruments only. | Financial/legal specialist and authorised cooperative governance decision-makers; lender/guarantee provider where relevant. | Resolve before any live guarantee or borrowing representation. |
| PB-08 — entity-form legal requirements | Build a source-linked configurable requirement catalogue with legal-validation status. | Zambian legal/regulatory counsel and relevant registrars/competent authorities. | Resolve before enforcing a checklist or representing an entity as legally compliant. |
| PB-09 — pricing and commercial sustainability | Do not introduce unapproved billing/subscription functionality; preserve configurable commercial extension points. | Product Owner, commercial/finance lead, legal counsel and intended payer/customer stakeholders. | Resolve before commercial launch, billing or contractual fee commitments. |
| PB-10 / NFR-AV-001, PERF-001, REC-001, SCALE-001, UX-001, I18N-001 | Build telemetry, test harnesses, workloads and measurement procedures; use provisional engineering targets only as clearly labelled internal observations, not approved release thresholds. | Architecture/engineering, QA/performance, operations and relevant language/accessibility specialists. | Approve values, workload, environment, observation window and pass/fail rules before pilot/production NFR acceptance. |
| PB-11 — external API terms and availability | Use assisted verification and controlled imports; keep provider integration disabled or simulated. | Integration owner, legal/procurement and provider representatives. | Resolve before production connector activation. |

The table is an escalation aid, not a substitute for the source register or professional advice. The list of required disciplines should be refined as the accountable people are identified.

## 8. Future Phase 2+ programme plans

Every future programme-phase plan must include a section titled **Deferred Decisions, Specialist Approvals and Escalation**. At minimum, it must:

- state which decisions/approvals are prerequisites, which can be deferred during development, and which block only live activation;
- reference existing canonical decision IDs rather than creating duplicate decision namespaces;
- identify the WPs and requirements affected;
- specify the interim treatment and reversibility expectations;
- identify the required expertise and accountable authority, even if the individual is not yet appointed;
- state the escalation trigger and latest decision point;
- describe the evidence that must be gathered to support the decision; and
- include decision resolution and implementation verification in the phase exit criteria.

A future phase plan may add new decision records, but must preserve source lineage and must not erase or silently downgrade unresolved items carried forward from an earlier phase.

## 9. CI, traceability and evidence requirements

CI and WP governance should enforce the following:

- Every WP identifies the decision-register items that affect its scope.
- A WP cannot silently change an interim policy value or convert a pending state into an approved state.
- Configuration and policy changes record version, source decision ID, approving authority and effective date where applicable.
- Test inventories distinguish synthetic/simulated behaviour from live-provider or legally approved behaviour.
- Mandatory Cucumber scenarios execute through the V5 profile and are reported separately from Phase 1 regression inventories.
- Candidate evidence records the WP candidate SHA, requirement/scenario IDs, command, exit code, environment, result counts, skip reasons and artifact hashes.
- WP acceptance records open decision items and the exact limitations they impose.
- The integrated V5 release candidate is tested on one clean candidate SHA; evidence from different WP commits cannot be aggregated as if it proved one integrated release.
- Decision and independent review records are append-only. Corrections create new records that reference the superseded record; they do not erase history.
- CI may enforce that required tracker fields exist and that prohibited activation paths remain disabled. CI must not treat a tracker entry or a synthetic test pass as professional approval.

## 10. Phase 2 completion and release are separate decisions

Phase 2 can reach its engineering completion milestone when:

- all nine serial WP candidates have passed their required acceptance and independent review;
- the integrated V5 release candidate passes the full required regression and cross-cutting test set on one exact candidate;
- traceability and evidence are complete;
- every deferred/overridden decision has a recorded disposition, accountable owner and release consequence; and
- no unresolved issue is hidden or treated as approved by implementation progress.

Pilot or production release requires a separate authorisation. That authorisation must confirm that the decisions, legal/policy approvals, external agreements, security/privacy controls, operational readiness and measurable NFR thresholds relevant to the intended release scope have been resolved and verified. Phase 2 engineering completion must never be represented as automatic permission to activate live operations.

## 11. Document integration and maintenance

This document should be referenced from:

1. `Implementation/V5/README.md` — as the explanation of Phase/WP hierarchy and decision governance;
2. `Implementation/V5/IMPLEMENTATION_SEQUENCE.md` — as the governing reference for Phase 2 scope, serial WP execution and deferred-decision review;
3. `Implementation/V5/WORK_PACKAGE_TEMPLATE.md` — as a required section/reference for decision impacts, interim treatment and escalation;
4. each WP card — by reference, with only that WP's affected decision IDs and local consequences listed;
5. the Consolidated Decision Register — by adding or linking the Deferred Decision and Approval Tracker without duplicating canonical identifiers; and
6. the Process and CI Remediation Plan — by making decision-state/activation-control checks part of WP evidence and acceptance.

The Product Owner is responsible for adopting this governance model and ensuring that qualified decision-makers are appointed or engaged. The developer is responsible for maintaining technical traceability, implementing approved interim treatments, surfacing new decision needs and preparing evidence/options. The developer is not responsible for supplying professional approvals outside their competence or authority.

## 12. Authority and interpretation

This is a proposed governance model derived from the supplied Symphony V5 v2.0 implementation baseline and the Owner Implementation Authorisation. It does not itself approve the BRD, PRS, SDD, any legal/policy position, NFR threshold, external agreement or release. Where this document and a subsequently approved source specification conflict, the authorised change-control process must reconcile the documents and retain the decision history.

**Core rule:** Development may proceed under the defined override, but no deferred approval or substantive decision is forgotten, presumed, or silently made by the developer. It remains visible, assigned to the right competence, supported by evidence, and escalated by its required decision point.
