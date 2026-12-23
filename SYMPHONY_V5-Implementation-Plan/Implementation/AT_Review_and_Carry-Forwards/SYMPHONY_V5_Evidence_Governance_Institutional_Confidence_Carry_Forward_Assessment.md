# SYMPHONY V5 — Evidence Governance and Institutional Confidence Carry-Forward Assessment

**Document ID:** SYMPHONY-V5-CF-EG-001  
**Version:** 1.0  
**Date:** 22 December 2026  
**Status:** Proposed carry-forward specification; pending owner, architecture and QA review  
**Baseline:** SYMPHONY V5 v2.0 DRAFT BRD / PRS / SDD and current WP-V5-00–08 implementation plan  
**Primary destination:** `Implementation/AT_Review_and_Carry-Forwards/`  
**Purpose:** Route and define additional implementation-design work arising from the evidence governance and institutional confidence review, using the existing V5 carry-forward process. This document does not amend or supersede the BRD, PRS, SDD, master traceability matrix, existing WP cards or canonical acceptance identifiers.

---

## 1. Executive disposition

The review findings are predominantly **work-package elaboration and implementation-contract carry-forwards**, not new business or product requirements. The existing BRD/PRS/SDD already establish the relevant outcomes and constraints at a level that can be elaborated within the owning WPs.

The appropriate treatment is therefore:

1. Preserve the approved/current BRD, PRS and SDD requirement baseline.
2. Add the detailed work below to the relevant WP cards and their implementation/acceptance plans through the existing carry-forward process.
3. Retain traceability to existing requirement IDs; do not create new `FR-*`, `NFR-*`, `DOM-*` or `AT-*` identifiers in this carry-forward document.
4. Do not treat this document itself as implementation authorization, policy approval, assurance approval, WP acceptance or closure evidence.
5. If elaboration exposes a genuinely missing normative product obligation, raise that separately through the established change-control process. Do not silently expand a WP beyond its approved requirements.

**Primary finding:** WP-V5-04 is the principal destination for the evidence confidence and assurance elaborations. WP-V5-07 owns the institutional-facing presentation, package and recipient examination aspects. WP-V5-08 owns platform-level assurance and cross-cutting security, resilience and operational proof. WP-V5-00 provides shared architectural guardrails where necessary, but should not become a duplicate owner of evidence-domain behaviour.

## 2. Work-package routing assessment

| Review finding | Primary WP | Supporting WP(s) | Disposition |
|---|---|---|---|
| Evidence confidence / assurance determination model | WP-V5-04 | WP-V5-07; WP-V5-08 | Elaborate evidence assurance classification and the basis, scope and limitations of claim-level assessments. WP-V5-07 defines how the resulting profile is disclosed; WP-V5-08 validates platform-wide auditability and controls. |
| Claim-to-evidence relationship model | WP-V5-04 | WP-V5-06; WP-V5-07 | WP-V5-04 owns the generic assertion-to-evidence relationship and support/challenge trace. WP-V5-06 supplies domain claims and source records from operational/financial workflows. WP-V5-07 packages authorised relationships for institutional recipients. |
| Source independence and dependency assessment | WP-V5-04 | WP-V5-07 | WP-V5-04 records source identity, relationship, dependency, common-origin and conflict information relevant to corroboration. WP-V5-07 preserves relevant source/relationship context in issued packages. |
| Evidence sufficiency and materiality | WP-V5-04 | WP-V5-06; WP-V5-07 | WP-V5-04 supports versioned, claim/use-specific evidence criteria and records the applied criteria. Domain-specific claim context comes from WP-V5-06; recipient-specific requirements and request scope are handled by WP-V5-07. Do not invent universal thresholds. |
| Verifier qualification and assurance governance | WP-V5-04 | WP-V5-07; WP-V5-05 where governance authority is relevant | WP-V5-04 owns verifier competence, authority, mandate, independence/conflict and engagement-level assurance records. WP-V5-07 owns provider assignment and exchange workflow, not the assurance conclusion. WP-V5-05 is consulted only where a verifier's authority depends on enterprise governance/resolution records. |
| Discrepancy and contradictory evidence resolution | WP-V5-04 | WP-V5-06; WP-V5-07 | WP-V5-04 owns evidence-level contradiction, challenge, review, resolution and residual-uncertainty records. WP-V5-06 owns reconciliation of operational/financial domain records; WP-V5-07 owns recipient questions/responses and exchange of remediation outcomes. |
| Platform assurance and institutional trust | WP-V5-08 | WP-V5-00; WP-V5-04; WP-V5-07 | WP-V5-08 owns cross-cutting proof of security, resilience, auditability, key management, recovery and operational controls. WP-V5-00 owns shared tenant/domain invariants; WP-V5-04 owns correctness of evidence-domain operations; WP-V5-07 owns exchange-boundary controls. |
| Institutional assurance reporting / Evidence Assurance Profile | WP-V5-07 | WP-V5-04; WP-V5-08 | WP-V5-07 owns recipient-facing representation, export/package content, disclosure controls and institutional examination workflow. WP-V5-04 supplies governed assurance data; WP-V5-08 supplies platform-control evidence and limitations where approved for disclosure. |

### 2.1 Why these are not BRD/PRS changes

The current specifications already provide the relevant foundations:

- BRD business outcomes include evidence, assurance, reporting and stakeholder access.
- PRS `FR-EVD-001`–`FR-EVD-008` cover evidence identity/acquisition, provenance, versioning/correction, assurance classification, custody/integrity, attestation/verification/challenge, retention/disposition and export/portability.
- PRS exchange and institutional workflow requirements cover controlled projections, packages, lender evidence requests/dossiers, provider workflows and recipient interactions.
- SDD §4.4 and related evidence design sections establish the evidence/assurance model and relevant persistence and command boundaries.
- WP-V5-04 already owns the complete `FR-EVD-001`–`FR-EVD-008` family.
- WP-V5-07 already owns the institutional exchange and provider workflow requirement families.
- WP-V5-08 already owns cross-cutting security, privacy, audit, observability, recovery, reliability and NFR acceptance.

The work below makes the existing obligations more precise and testable. It does not, by itself, introduce a new product promise.

## 3. Carry-forward task definitions

Task IDs below are local identifiers for this carry-forward document only. They are not canonical requirement or acceptance IDs. The owning WP must map each task to its existing requirement IDs, scenarios and test contracts when the carry-forward is accepted into that WP.

### CF-EG-01 — Claim-level evidence confidence and assurance profile

**Primary owner:** WP-V5-04 — Evidence and assurance  
**Supporting:** WP-V5-07, WP-V5-08  
**Existing requirement trace:** `FR-EVD-002`, `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`  
**Purpose:** Define how the system represents the evidential basis and limitations of a particular claim without conflating evidence integrity, verification status, factual truth or creditworthiness.

**Requirements to add to WP-V5-04:**

1. Define a claim-level assurance assessment distinct from the assurance classification of an individual evidence item.
2. Bind each assessment to a uniquely identifiable claim/assertion, subject, period or effective time, intended use/scope, assessment time and applicable criteria/policy version.
3. Record the evidence items and exact versions relied upon, their support/challenge relationship, source, relevant provenance, verification outcomes and any material dependencies.
4. Represent dimensions separately where applicable: provenance, integrity, authority, corroboration/source independence, methodology, temporal currency and coverage/completeness.
5. For each dimension, support explicit states such as established, partially established, not established, not assessed, not applicable and disputed, with controlled definitions and rationale. Final vocabulary is subject to architecture/QA review.
6. Record assessment conclusion, limitations, exceptions, unresolved matters, assessor/authority and assessment history.
7. Preserve prior assessments and policy versions; reassessment must not overwrite the basis of an earlier institutional decision.
8. Do not produce an unexplained universal confidence percentage or a single trustworthiness score. If a future product decision introduces numerical outputs, require separately approved methodology, calibration evidence, intended-use boundaries and validation.
9. Do not infer creditworthiness, investment suitability, impact additionality or factual truth from an evidence assurance profile.
10. Ensure an assessment can be reconstructed from the referenced evidence versions and recorded criteria.

**Acceptance evidence required:**

- Tests distinguish item-level assurance classification from claim-level assessment.
- A claim supported by integrity-protected but uncorroborated evidence is not represented as independently corroborated.
- A claim with incomplete coverage or unresolved challenge visibly retains those limitations.
- Reassessment creates a new traceable assessment and preserves the previous result and basis.
- Exported assessment references resolve to the exact evidence versions and criteria used.

### CF-EG-02 — Explicit claim-to-evidence relationships

**Primary owner:** WP-V5-04  
**Supporting:** WP-V5-06, WP-V5-07  
**Existing requirement trace:** `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`; domain claims remain owned by their source WPs.

**Requirements to add to WP-V5-04:**

1. Define a generic relationship between a claim/assertion and one or more evidence items or versions.
2. Support relationship semantics that distinguish support, partial support, contradiction, contextual relevance and supersession; final enumerations require review.
3. Record the specific proposition or portion of a claim supported or challenged, rather than implying that an entire document proves every claim associated with it.
4. Record relationship creator, time, rationale, source and subsequent changes.
5. Support derived claims and preserve links to source claims and evidence without confusing derivation with independent corroboration.
6. Permit evidence to support multiple claims and claims to rely on multiple evidence items without losing tenant, subject, scope or version boundaries.
7. Preserve contradictory evidence and relationships; do not silently discard inconvenient or superseded material.
8. Keep operational/financial source-of-record ownership in WP-V5-06. WP-V5-04 governs the evidence relationship, not the underlying accounting or operational calculation.

**Acceptance evidence required:**

- A revenue claim can be traced to source sales, delivery and payment evidence, with exact versions.
- A single evidence item can support more than one claim without duplicated or detached provenance.
- A contradiction can be linked to the affected claim and remains visible in a reconstructed assessment.
- A derived claim identifies its inputs and derivation history.

### CF-EG-03 — Source independence and dependency assessment

**Primary owner:** WP-V5-04  
**Supporting:** WP-V5-07  
**Existing requirement trace:** `FR-EVD-002`, `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`.

**Requirements to add to WP-V5-04:**

1. Record the identity and capacity in which a source provides evidence, including whether it is the claimant, a related party, a counterparty, an intermediary, a public/official source or a verifier, as applicable.
2. Record known relationships relevant to independence, including common ownership/control, employment, financial interest, contractual dependency, agency, common management or other declared conflicts.
3. Record whether apparently separate records derive from the same underlying source, dataset, measurement, declaration or intermediary.
4. Distinguish the number of records from the number of meaningfully independent sources.
5. Record the basis, reviewer and date of any independence assessment, including unknown or unassessed relationships.
6. Do not automatically infer independence from different organisations, user accounts, devices, documents or signatures.
7. Do not treat source dependency as automatic invalidation; expose it as a limitation for the applicable assessment and institutional purpose.

**Acceptance evidence required:**

- Two records derived from one original declaration are not represented as two independent corroborating sources.
- A declared common ownership or financial relationship is visible in the assessment context.
- Unknown source relationships remain unknown rather than being silently treated as independent.
- Changes to a source relationship do not rewrite historical assessments.

### CF-EG-04 — Evidence sufficiency, materiality and intended-use criteria

**Primary owner:** WP-V5-04  
**Supporting:** WP-V5-06, WP-V5-07  
**Existing requirement trace:** `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`; applicable domain and lender workflow requirements remain owned by their WPs.

**Requirements to add to WP-V5-04:**

1. Support criteria profiles applicable to a defined claim type and intended use, rather than one universal evidence threshold.
2. Record criteria provenance, version, effective period, approving authority and scope.
3. Allow criteria to consider materiality, consequence of error, evidence availability, recency, coverage, source independence and practical proportionality.
4. Distinguish mandatory evidence conditions from recommended corroboration and contextual information.
5. Record which criteria were applied, satisfied, partially satisfied, not satisfied, not assessed or waived, including the authority and rationale for any permitted exception.
6. Ensure that a lender/investor's own acceptance criteria remain institution-owned. SYMPHONY may represent and evaluate an authorised profile but must not imply that its profile replaces institutional underwriting or investment due diligence.
7. Keep policy values configurable and versioned where competent approval is pending. Do not invent or hard-code thresholds through implementation convenience.
8. Ensure a change in criteria does not retrospectively alter the criteria applied to an earlier assessment.

**Acceptance evidence required:**

- The same evidence set can be assessed against two different explicitly identified intended-use profiles without conflating their results.
- Missing mandatory evidence is distinguished from missing optional/contextual evidence.
- A pending or unapproved criteria profile cannot be represented as an approved institutional rule.
- Assessment records preserve the exact criteria version used.

### CF-EG-05 — Verifier competence, authority and engagement governance

**Primary owner:** WP-V5-04  
**Supporting:** WP-V5-05 where an enterprise resolution or delegation establishes authority; WP-V5-07 for provider assignment/exchange  
**Existing requirement trace:** `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`; `FR-TA-*` remains WP-V5-07-owned.

**Requirements to add to WP-V5-04:**

1. Distinguish verifier identity, organisational affiliation, professional credentials, competence scope, engagement mandate and engagement-specific authority.
2. Record credential issuer, credential identifier/reference, scope, validity period, verification status and relevant expiry/withdrawal status where available.
3. Record the claim/evidence scope, criteria, methodology, sampling or inspection approach where relevant, limitations, findings and conclusion for each verification engagement.
4. Record engagement-specific independence declarations and conflicts, not only a general provider status.
5. Ensure verifier competence is relevant to the claim type and verification method; a generic approved-provider label must not imply competence for every claim.
6. Preserve verification history, corrections, withdrawal, supersession and challenge.
7. Distinguish provider task completion or submission from acceptance of a verification conclusion.
8. Do not allow a provider to alter source evidence merely by virtue of being assigned a remediation or verification task.
9. Keep recognition/accreditation decisions with the competent external or internal authority. The platform records and checks the available basis; it does not invent professional recognition.

**Acceptance evidence required:**

- A verifier whose credential is expired, withdrawn, out of scope or not established cannot silently be represented as currently qualified for the engagement.
- A verifier assignment does not itself create an independent verification result.
- Engagement scope and limitations are retained with the conclusion.
- A conflict declaration changes the engagement's independence assessment without deleting the original declaration or earlier state.
- Provider submission and beneficiary/source-side review remain distinct events and authorities.

### CF-EG-06 — Contradiction, discrepancy and residual-uncertainty handling

**Primary owner:** WP-V5-04  
**Supporting:** WP-V5-06 for domain reconciliation; WP-V5-07 for institutional questions and responses  
**Existing requirement trace:** `FR-EVD-003`, `FR-EVD-006`, `FR-EVD-008`; relevant operational/financial requirement IDs remain WP-V5-06-owned.

**Requirements to add to WP-V5-04:**

1. Define a structured discrepancy record linking competing claims, evidence versions, affected scope and source relationships.
2. Distinguish a challenge/dispute, a factual discrepancy, a correction, a replacement, a verification finding and a resolved/unresolved status.
3. Preserve all competing values and original evidence; no automatic selection based only on recency, assurance label or source seniority.
4. Record investigation steps, responsible reviewer, rationale, resolution authority, resolution time and supporting evidence.
5. Permit partial resolution where only part of a claim is resolved.
6. Record residual uncertainty and unresolved issues in any subsequent claim-level assurance profile or export.
7. Link domain reconciliations back to WP-V5-06's authoritative financial/operational records without duplicating or redefining domain ledger rules.
8. Ensure recipient questions and responses exchanged through WP-V5-07 can be linked to the relevant claim, evidence package and source-side resolution workflow.

**Acceptance evidence required:**

- Conflicting reported, buyer-confirmed and warehouse-confirmed quantities remain separately represented.
- Resolution records explain the chosen disposition and preserve rejected/remaining alternatives.
- Unresolved discrepancies visibly limit the affected assessment and recipient package.
- A later correction does not erase the original discrepancy or previous recipient-facing snapshot.

### CF-EG-07 — Institutional Evidence Assurance Profile and package disclosure

**Primary owner:** WP-V5-07  
**Supporting:** WP-V5-04, WP-V5-08  
**Existing requirement trace:** `FR-PRJ-011`, `FR-EXT-005`, `FR-EXT-006`, `FR-XCH-001`–`FR-XCH-004`, `FR-EVD-008`.

**Requirements to add to WP-V5-07:**

1. Define a recipient-facing, permissioned representation of claim-level assurance information supplied by WP-V5-04.
2. Make clear what the profile covers: enterprise, claim, reporting period, evidence package, assessment version and intended use.
3. Present established, partially established, not established, not assessed and disputed dimensions without collapsing them into a misleading single trust score.
4. Include material limitations, incomplete coverage, unresolved discrepancies, source dependencies, verification scope and assessment date where authorised.
5. Preserve the distinction between self-attested, document-supported, platform-validated, cooperative-internally-verified and independently-verified evidence.
6. Include sufficient references and integrity/provenance metadata for an authorised recipient to examine the basis of a claim, subject to the source tenant's disclosure permissions and privacy constraints.
7. Bind every issued profile/package to a reproducible snapshot of the exact assessment, criteria and evidence versions disclosed.
8. Ensure later corrections, revocations or reassessments do not silently mutate an already-issued package. Record subsequent updates and the relationship to prior packages.
9. Support recipient questions, evidence requests and responses linked to the specific claim/package.
10. State explicitly that the profile is an evidence-assurance representation, not a credit decision, investment recommendation, guarantee of truth or substitute for the recipient's due diligence.
11. Keep source-side records and raw tenant data protected; recipient access must remain bounded by the existing projection and package architecture.

**Acceptance evidence required:**

- A recipient can distinguish what is supported, unverified, disputed and outside scope.
- A recipient can trace an authorised claim to the disclosed evidence references and exact package snapshot.
- A subsequent correction creates a traceable update rather than silently changing a previously issued snapshot.
- Recipient access cannot retrieve undisclosed source records or arbitrary source-tenant data.
- The profile does not state or imply that SYMPHONY has approved a financing or investment decision.

### CF-EG-08 — SYMPHONY platform assurance and operational trust evidence

**Primary owner:** WP-V5-08  
**Supporting:** WP-V5-00, WP-V5-04, WP-V5-07  
**Existing requirement trace:** applicable `NFR-AUD-001`, `NFR-OBS-001`, `NFR-SEC-*`, `NFR-PRV-001`, `NFR-REC-001`, `NFR-REL-001`, `NFR-AV-001`, `NFR-PORT-001`, and relevant `SEC-ACC-*` requirements. Exact mapping must be confirmed against the controlled matrix by the WP owner.

**Requirements to add to WP-V5-08:**

1. Define the platform assurance evidence required to demonstrate that evidence-domain controls operate as designed.
2. Cover audit-log integrity, privileged access, separation of duties, access review, key custody/rotation/revocation, backup and recovery, disaster recovery, retention/disposition controls, monitoring and incident handling as applicable to the approved architecture.
3. Demonstrate that evidence records and their audit histories remain retrievable and verifiable through supported backup, restore, migration and export procedures.
4. Demonstrate that platform operators cannot silently rewrite evidence history or bypass tenant and authority boundaries.
5. Define independent review or audit evidence for material platform controls, including scope, reviewer independence, period, findings and remediation status.
6. Distinguish design assertions, control implementation evidence, test evidence, independent review and formal certification. Do not imply certification where none exists.
7. Define the platform-level limitations and service-continuity disclosures that may be shared with institutions through WP-V5-07.
8. Ensure security and recovery evidence does not disclose secrets, private keys, sensitive tenant content or exploitable internal configurations.
9. Map each assurance claim to the relevant control, test or independent evidence and preserve the evidence version and review period.

**Acceptance evidence required:**

- Negative tests demonstrate that privileged or cross-tenant actions cannot silently bypass governed controls.
- Recovery tests demonstrate integrity and traceability after restore, with recorded limitations.
- Key lifecycle and privileged access controls have testable evidence.
- Platform assurance statements are traceable to actual control evidence and do not claim certification or universal security.
- Institutional disclosures contain only approved summaries and do not expose secrets or exploitable configurations.

### CF-EG-09 — Configurable assurance-rule applicability and VVB provider-tenant assignment

**Primary owners:** WP-V5-04 for assurance profiles, verifier history and rule evaluation; WP-V5-07 for institution assignment, controlled projection, provider-tenant task workspace and returned submission.
**Supporting:** WP-V5-00 for tenant isolation and exchange invariants; WP-V5-08 for audit/security assurance.
**Existing requirement trace:** `FR-EVD-004`, `FR-EVD-006`, `FR-EVD-008`, `FR-PRJ-011`, `FR-PRJ-012`, `FR-TA-001`–`FR-TA-004`, `FR-TEN-001`, `FR-XCH-001`; AT-024 remains WP-V5-04 assurance-policy ownership and AT-016 remains its primary acceptance scenario; WP-V5-07 is assigned the separate-provider-tenant VVB exchange implementation required by AT-016, with AT-063/066 covering projection and provider assignment. Applicable security assertions apply across both WPs.

**Requirements to add to WP-V5-04:**

1. Record validation and verification engagements, verifier body, personnel/team roles, applicable registration/accreditation, competence scope, conflict/impartiality declarations and independent review, whether or not a reuse restriction is active.
2. Bind each project assurance profile to a version, effective period, jurisdiction and activity-classification basis, instrument/program and cited rule/version. Preserve profile history and the rule-evaluation result used for each assignment.
3. Support `record_only`, `warn` and `block` outcomes. With no applicable profile/rule, record history without applying a global same-verifier reuse block.
4. Resolve mandatory legal rules independently of the project's weaker configured preference. When Zambia SI No. 5 of 2026 regulation 26 applies to a carbon credit generation activity, block a verifier body or person involved in validation from verification of that same activity; the project cannot opt out.
5. Apply additional restrictions for green bonds or other instruments only when their applicable framework/program requires them. ISO 14065 impartiality requirements must not be represented as a universal same-VVB prohibition.
6. Keep rule applicability source/basis and resulting rationale reviewable. A profile configuration is not proof that a credential, accreditation or legal classification was independently verified.

**Requirements to add to WP-V5-07:**

1. Institution portfolio/workflow assignment issues a minimized, authorized, scope-bounded project/evidence projection to the VVB's own provider tenant.
2. VVB users authenticate only in their provider tenant. Do not create a source cooperative/institution tenant user or grant source-row access to the provider.
3. Carry opaque source projection/task references, provider identity, activity and exact evidence versions, assignment scope, applicable assurance-policy evaluation, team/qualification/conflict information and returned finding provenance through the task/submission lifecycle.
4. Return the submission for explicit source/institution review and application. Assignment or provider completion is not itself an accepted verification conclusion.
5. Evaluate the WP-V5-04 assurance profile before dispatch and persist the rule/profile version and allow/warn/block result. Preserve revocation/expiry and audit history on both sides without sharing source tenant records.

**Acceptance evidence required:**

- Small-ticket enterprise project with no applicable separation rule records reuse and proceeds; no global block is applied.
- A configured `warn` produces a visible, persisted warning; a configured `block` denies the assignment and retains the evaluation.
- A covered Zambia carbon credit activity cannot disable the regulation 26 same-activity prohibition.
- A green-bond project is not blocked solely by its instrument label; the selected applicable framework rule determines the result.
- The institution issues a bounded projection, the VVB sees the task in its own tenant, and submission returns for explicit review; provider users have no source-tenant account or direct source access.
- Engagement and policy histories remain append-only and tied to exact activity, evidence version, provider assignment and assurance-profile version.

## 4. Cross-WP boundaries and non-duplication rules

1. **WP-V5-04 is the system-of-record owner for generic evidence governance.** It owns evidence identity/version, provenance, custody, integrity, attestation, verification, claim relationships, evidence-level challenge and assurance assessment.
2. **WP-V5-06 remains the system-of-record owner for operational and financial domain facts.** WP-V5-04 must reference those facts as evidence or claim inputs, not implement a parallel ledger or redefine transaction reconciliation.
3. **WP-V5-07 owns controlled institutional exchange.** It packages and discloses authorised assurance information; it does not independently calculate or certify the underlying assurance conclusion.
4. **WP-V5-08 owns cross-cutting platform assurance.** It demonstrates that platform controls are effective; it does not become the owner of evidence-domain semantics.
5. **WP-V5-00 owns shared architecture and tenant invariants.** Any shared contract changes must be reviewed there, but WP-V5-00 must not absorb WP-V5-04's evidence behaviour.
6. **WP-V5-05 remains owner of enterprise governance and decision authority.** Its records may provide evidence of authority, but verifier competence and engagement assurance remain WP-V5-04 responsibilities.
7. No task authorises unrestricted access to source-tenant data, automatic legal recognition, automatic institutional acceptance or automated lending/investment decisions.
8. No task authorises the platform to represent every recorded item as verified or every independent verifier as competent for every claim.

## 5. Carry-forward process and required repository updates

Apply the existing process documented in:

- `Implementation/AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md`
- `Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md`
- `Implementation/V5/IMPLEMENTATION_SEQUENCE.md`
- `Implementation/V5/WORK_PACKAGE_TEMPLATE.md`
- `Implementation/V5/PROCESS_AND_CI_REMEDIATION_PLAN.md`
- `Implementation/V5/WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md`

This document is a routing and task-definition input to that process. It is not a substitute for the following updates.

### 5.1 WP-V5-04 updates

When WP-V5-04 is prepared for execution, incorporate CF-EG-01 through CF-EG-06 into its card as explicit design contracts and acceptance work. Map each task to exact existing requirement IDs and the relevant existing AT/NAT scenarios. If current scenarios do not adequately prove a required behaviour, propose additional scenario detail or a new scenario through the established QA governance; do not silently repurpose an existing AT ID.

Update, as applicable:

- WP-V5-04 scope/design-contract section.
- WP-V5-04 acceptance coverage and fixture contracts.
- E01 feature files, step-definition map and acceptance inventory.
- Evidence-domain persistence/command/event/API contract where the existing SDD permits elaboration.
- WP-specific scope reconciliation and implementation plan.
- Evidence manifest and closeout checklist templates only where required by the accepted design.

### 5.2 WP-V5-07 updates

Incorporate CF-EG-07 as an institutional exchange and recipient-package elaboration. Explicitly identify WP-V5-04 as the authoritative source of assurance assessment data and define the immutable package/snapshot boundary. Map to existing exchange and lender workflow requirements and scenarios.
Incorporate the WP-V5-07 portion of CF-EG-09 into AT-063/AT-066 provider workflows: institution-initiated scoped projection to the VVB's own tenant, provider task/submission, source-side review, and use of the WP-V5-04 profile evaluation before dispatch. Keep verifier identity and evidence assurance history sourced from WP-V5-04.

Update, as applicable:

- WP-V5-07 design contracts and acceptance criteria.
- X01/F01 scenario fixtures and feature assertions.
- Projection/package schema and disclosure-profile contracts, subject to architecture review.
- Recipient question/response and package-version traceability.
- Acceptance inventory and step-definition map.

**WP-V5-04 closeout routing update:** Per Product Owner direction, AT-016's provider-tenant exchange implementation and passing acceptance evidence are deferred to WP-V5-07 under CF-EG-09. The WP-V5-04 gate manifest records this as an owner-approved development-closeout review exception. AT-016 remains a WP-V5-04 primary scenario and is not represented as passed; the exception permits independent closeout review to proceed and requires the reviewer to assess it explicitly. WP-V5-07's assigned exchange and AT-063/AT-066 acceptance obligations remain active, and WP-V5-04 must reopen integrated AT-016 acceptance when that work is delivered.

### 5.3 WP-V5-08 updates

Incorporate CF-EG-08 into the cross-cutting hardening and NFR acceptance work. Map each control to the exact existing NFR/SEC requirement and applicable R01/NAT/AT acceptance evidence. Do not add numerical NFR targets without the required owner approval.

Update, as applicable:

- WP-V5-08 control-to-evidence matrix.
- Security, privacy, audit, observability and recovery test contracts.
- R01 feature files and relevant NAT scenarios.
- Independent review and platform assurance evidence requirements.
- Release/recipient disclosure boundaries in coordination with WP-V5-07.

### 5.4 Traceability and change control

- Preserve all existing canonical requirement and acceptance identifiers.
- Add the local CF-EG task references to the owning WP card and carry-forward register only after the carry-forward is accepted.
- Update the master traceability matrix only if an actual requirement-to-owner or requirement-to-acceptance mapping changes; do not alter it merely to record explanatory task detail.
- If a new acceptance scenario is required, create it through the canonical acceptance inventory process and maintain the existing QA-card/WP ownership rules.
- Record any unresolved design decision with its competent owner, interim treatment, affected WP and closure evidence.
- Preserve superseded mappings and history; do not delete prior carry-forward records.
- No task is closed by this document or by a planning-only update. Closure requires implementation, passing acceptance evidence, exact candidate binding and independent review under the existing WP exit process.

## 6. Explicit exclusions

This carry-forward does not:

- Amend the BRD, PRS/FRS, SDD or master traceability baseline.
- Create a new platform-wide numerical confidence score.
- Define universal evidence thresholds or institutional underwriting criteria.
- Certify SMEs, cooperatives, verifiers, evidence or the platform.
- Guarantee factual truth, creditworthiness, investment suitability, impact additionality or fraud prevention.
- Transfer operational/financial source-of-record ownership from WP-V5-06.
- Transfer controlled exchange ownership from WP-V5-07.
- Transfer cross-cutting security/NFR ownership from WP-V5-08.
- Authorise production use, external disclosure or live verifier/provider activation beyond existing gates.
- Assert that any of the listed behaviours are already implemented or accepted.

## 7. Review and disposition checklist

Before adding these tasks to the canonical carry-forward register, the authorised reviewers should confirm:

- [ ] WP ownership and supporting dependencies are correct.
- [ ] No existing BRD/PRS/SDD requirement is being duplicated or contradicted.
- [ ] Each task maps to exact existing requirement IDs.
- [ ] Existing acceptance scenarios are sufficient or the need for new scenarios is explicitly identified.
- [ ] WP-V5-04 remains the primary owner of generic evidence governance.
- [ ] WP-V5-07 remains the primary owner of institutional-facing disclosure and exchange.
- [ ] WP-V5-08 remains the primary owner of platform-level assurance and cross-cutting controls.
- [ ] Policy, legal, accreditation and institutional criteria are not being decided by implementation authors.
- [ ] New data contracts or persistence changes are reviewed through the architecture process.
- [ ] Carry-forward register, WP cards, QA inventory, step maps and traceability are updated consistently.
- [ ] No item is marked closed without the required implementation and independent evidence.

## 8. Provenance and limitations

This assessment was prepared by reviewing the supplied `Prototype.zip` implementation-plan material, including the V5 WP sequence, WP-V5-04, WP-V5-07, WP-V5-08 and WP-V5-00 cards, the existing carry-forward register, the Phase/WP governance model and the WP template.

It is a static architectural and work-package routing assessment. It does not claim that repository files have been modified, that the proposed carry-forwards have been formally accepted, or that any implementation or acceptance test has been executed.

**Recommended disposition:** Accept as a proposed carry-forward specification for review. Route CF-EG-01–06 to WP-V5-04, CF-EG-07 to WP-V5-07, CF-EG-08 to WP-V5-08, and CF-EG-09 across WP-V5-04/WP-V5-07 with the split ownership and supporting dependencies stated above. Do not revise BRD/PRS/SDD solely to accommodate these elaborations.
