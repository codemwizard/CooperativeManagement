# Symphony v2.0 Specification Pack — Pre-Phase 2 Audit Report

**Audit Date:** 14 December 2026  
**Audit Scope:** `SYMPHONY_V5_Downstream_Specification_Pack_v2.0_DRAFT/` and `v2.0_BRDs/` (read-only audit; no source documents or code modified)  
**Authority Hierarchy:** `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md` → `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md` → `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md` → downstream registers/supplements → `Implementation/V5/`  
**Note on Core File Parity:** SHA-256 comparison confirms the 6 core files in `v2.0_BRDs/` (`01`, `02`, `03`, `04.csv`, `04.md`, `V2.0_RECONCILIATION_AND_VALIDATION_NOTES.md`) are byte-for-byte identical to their copies in `SYMPHONY_V5_Downstream_Specification_Pack_v2.0_DRAFT/`.

---

## 1. Phase 2 Readiness Verdict

**Verdict: NOT READY**

While the v2.0 reconciliation resolved the major v1.8/v1.9 structural defects (many-to-many geography, creator-based 5 ha contiguous core-site eligibility, source-generated projections, `FR-CMP`/`FR-EXT` work-package ownership, `AT-059` ownership, and CSV hygiene), Phase 2 implementation must not start against an unapproved baseline containing the following **blocking findings** (note: `AUD-001` archive SHA-256 drift is downgraded to Minor/informational while spec revisions are active and coding is frozen):

1. **AUD-002 (Critical — Contradiction / Traceability):** `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:846–873` (§14.1 Requirement-to-acceptance coverage index) contradicts PRS §13 and SDD §21 on 24 of 26 non-NFR rows (including omitting `AT-008`, `AT-025`, `AT-026`, `AT-034`, `AT-035` from `FR-PRJ-009–012`, omitting `AT-001`, `AT-022`, `AT-030` from `DOM-001–010`, and listing unrelated `AT-007`/`AT-030` under `FR-TA-001–005`).
2. **AUD-003 (Major — Traceability / Technical Gap):** `FR-ONB-001`–`FR-ONB-006` in `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:812–817` cite generic `"onboarding/identity evidence"` and `"onboarding evidence commands / corresponding events"` with no named persistence tables for bank-account verification (`FR-ONB-004`), credit-bureau consent (`FR-ONB-005`), or KYC loops (`FR-ONB-003`), and no named commands/events in SDD §6.2/§6.3.
3. **AUD-004 (Major — Traceability / Technical Gap):** `FR-PRJ-012` and `FR-TA-001`–`FR-TA-004` (`03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:838, 844–847`) reference `provider_assignments`, but SDD §6.2/§6.3 define no `ProviderAssignment.Create` / `ProviderAssignment.Revoke` command or `ProviderAssignmentCreated` / `ProviderAssignmentRevoked` event.
4. **AUD-005 (Major — Contradiction / Testability):** `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md:29` (and `.csv:6`) classifies `NFR-OFF-001` as `Binary / structural` yet sets Numeric threshold to `NOT_YET_APPROVED` under `PB-10`, violating its own rule in `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md:16, 19`.
5. **AUD-006 (Major — Governance / Approval Gate):** All 178 traceability rows carry `Approval_Status = DRAFT_PENDING_REVIEW` (`04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv`) and owner, architecture, legal/policy, security/privacy, and QA sign-offs remain pending (`01` §20, `02` §20, `03` §20, `08` §4).

*Note on structural SDD requirement-ID finding:* Unlike earlier drafts, **SDD v2.0 §21 (`03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:724–877`) and §22 (`879–895`) DO carry requirement IDs** for all 148 PRS requirements (`FR-*`, `DOM-*`, `SEC-ACC-*`, `NFR-*`). However, **SDD body sections §1–§20 carry almost no inline requirement IDs** (only sporadic references such as `DOM-010` in §16.1/§20, `FR-EXT-001–004`/`005–010` and `FR-CMP-001–007` in §16.1/§22, and `NFR-*` in §16.2). See `AUD-007` below.

---

## 2. Findings Table

| ID | Severity | Dimension | Location | Evidence | Issue |
|---|---|---|---|---|---|
| **AUD-001** | **Minor** | Contradiction | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:55`; `Implementation/V5/REPOSITORY_BASELINE.md:13, 20` | SDD: `"The inspected Prototype.zip (SHA-256 e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f) is a Phase 1 implementation baseline."` Baseline: `"SHA-256: ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50"` | **CONFIRMED (Non-blocking during frozen-code spec revisions).** SDD §2.1 cites a different `Prototype.zip` SHA-256 than the supplied archive recorded in `16` §4, `18` §7, `GENERATION_VALIDATION_RESULTS_v2.0.md:3–4`, and `REPOSITORY_BASELINE.md`. Expected while zip snapshots change during spec revision; pin one stable SHA before Phase 2 coding starts. |
| **AUD-002** | **Critical** | Contradiction / Traceability | `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:846–873` (§14.1) vs `§13:668–752` | L858: `\| FR-PRJ-009–012 \| AT-005; AT-028; AT-029; AT-041; AT-063; AT-066; AT-079 \|` vs L677/694/695/703/704 where `FR-PRJ-010` maps to `AT-008, AT-025, AT-026, AT-034, AT-035` | **CONFIRMED.** 24 of 26 non-NFR rows in PRS §14.1 are out of sync with PRS §13 and SDD §21 (e.g., `FR-PRJ-009–012` omits 5 ATs; `DOM-001–010` omits `AT-001/022/030` and adds 14 unmapped ATs; `FR-TA-001–005` lists `AT-007/030` and omits `AT-075`). |
| **AUD-003** | **Major** | Traceability (Technical Gap) | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:812–817` (§21) | `\| FR-ONB-001 \| ... \| \`requirement_catalogue_entries\`; onboarding/identity evidence; \`requirement_applicability_assessments\` \| \`RequirementApplicability.Evaluate\`; onboarding evidence commands / corresponding events \|` | **CONFIRMED.** `FR-ONB-001`–`FR-ONB-006` have no named onboarding commands/events in SDD §6.2/§6.3 and no dedicated tables for bank-account verification (`FR-ONB-004`), credit-bureau consent (`FR-ONB-005`), or KYC loop tracking (`FR-ONB-003`). |
| **AUD-004** | **Major** | Traceability (Technical Gap) | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:320, 325, 838, 844–847` | §4.8 L219: `\| \`provider_assignments\` \| ... \| Task-scoped provider assignment \|` §6.2 L320: `\| \`ProviderSubmission.Create\` / \`Submission.Review\` \|` | **CONFIRMED.** `provider_assignments` exists in §4.8 and §21, but SDD §6.2/§6.3 define no command/event to create, assign, or revoke a provider task/assignment (`FR-TA-001`, `FR-TA-004`, `FR-PRJ-012`). |
| **AUD-005** | **Major** | Contradiction / Testability | `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md:16, 19, 29`; `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:600, 764` | Doc 06 L29: `\| NFR-OFF-001 \| ... \| Binary / structural \| NAT-005 \| R01 \| NOT_YET_APPROVED \| PB-10 (any numeric sync target requires approval) \|` | **CONFIRMED.** Doc 06 §2 states `Binary / structural` NFRs use `NOT_APPLICABLE` for numeric thresholds, yet `NFR-OFF-001` is marked `NOT_YET_APPROVED` under `PB-10` while `NFR-OFF-001` in PRS §10 L600 defines no numeric threshold. |
| **AUD-006** | **Major** | Open Items / Governance | `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv`; `08_SPECIFICATION_README_v2.0_DRAFT.md:6, 34` | `Status: Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.` | **CONFIRMED.** All 178 matrix rows are `DRAFT_PENDING_REVIEW`; formal sign-offs in BRD §20, PRS §20, and SDD §20 are pending. |
| **AUD-007** | **Major** | Traceability | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:1–723` vs `724–877` | SDD §21 L726: `"This mapping is generated from the exact requirement IDs in PRS v2.0."` | **CONFIRMED.** Structural finding: SDD body sections (§1–§20) carry no systematic inline requirement IDs; traceability relies entirely on SDD §21/§22. Furthermore, SDD §21 uses copy-pasted boilerplate for `DOM-001`–`DOM-009` (L730–738) and `FR-ID-001`–`FR-ID-019` (L793–811), mis-mapping `FR-ID-007` (delegation) and `FR-ID-019` (affiliation) to `Person.Enrol`/`Membership.Create` instead of `AuthorityDelegation.Record` and `Affiliation.Propose`/`Disclosure.Authorise`. |
| **AUD-008** | **Major** | Traceability / SDD Consistency | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:321, 325` | §6.2 L321: `\| \`Audio.Upload\` / \`Audio.Process\` / \`Decision.Approve\` \|` vs §6.3 L325: `\`AudioUploaded/Processed\`, \`TranscriptReviewed\`, \`DecisionApproved\`` | **CONFIRMED.** SDD §6.3 lists `TranscriptReviewed`, `EvidenceCustodyRecorded`, and `EvidenceIntegrityChecked`, but SDD §6.2 omits corresponding commands (`Transcript.Review`, `Evidence.RecordCustody` / `Evidence.CheckIntegrity`); `FR-EVD-007` (legal hold/disposition) also lacks a hold/dispose command. |
| **AUD-009** | **Major** | Contradiction | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:630, 889`; `07_V5_WORK_PACKAGE_AND_ACCEPTANCE_COVERAGE_PLAN_v2.0_DRAFT.md:24`; `Implementation/V5/IMPLEMENTATION_SEQUENCE.md:20` | SDD §16.1 L630 & Doc 07 L24: `WP-V5-06` dependencies = `WP-V5-02; WP-V5-03; WP-V5-04`. SDD §22 L889 & Sequence L20: `WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05`. | **CONFIRMED.** `WP-V5-06` dependency list differs between SDD §16.1 / Doc 07 (`02, 03, 04`) and SDD §22 / Implementation Sequence (`01, 02, 03, 04, 05`). |
| **AUD-010** | **Major** | Testability | `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:603–608, 767–772`; `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md:32–37` | `NFR-AV-001`, `NFR-PERF-001`, `NFR-REC-001`, `NFR-SCALE-001`, `NFR-UX-001`, `NFR-I18N-001`: `"target values TBD pending approval"` / `NOT_YET_APPROVED` | **CONFIRMED.** Six quantitative NFRs have `TBD`/`NOT_YET_APPROVED` thresholds (`PB-10` / `PB-04`), blocking pilot/production acceptance. Note: `08_SPECIFICATION_README_v2.0_DRAFT.md:36–37` reserves `PB-10` and `PB-04` for owner/engineering decision, so no numeric targets are invented here. |
| **AUD-011** | **Minor** | Revision Hygiene | `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:940` | `"Build directly to the v1.6 many-to-many design; no single-anchor compatibility layer/backfill."` | **CONFIRMED.** Leftover `v1.6` reference in a normative v2.0 requirement table. |
| **AUD-012** | **Minor** | Revision Hygiene | `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:18`; `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md:18, 24, 701`; `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:18, 24, 1056`; `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:24, 898` | SDD L18: `"Supersedes \| SDD v1.6 DRAFT upon approval"`; BRD/PRS/SDD L24 & tail: `"v1.9 audit-correction reconciliation"` | **CONFIRMED.** SDD L18 says `v1.6` while BRD/PRS L18 say `v1.9`; all three core documents retain `v1.9 Audit-Correction Reconciliation` headings/notes at the end. |
| **AUD-013** | **Minor** | Revision Hygiene | `00_RECONCILIATION_AND_CHANGE_LOG_v2.0_DRAFT.md:23, 25`; `16_CROSS_DOCUMENT_CONSISTENCY_REPORT_v2.0_DRAFT.md:14, 16`; `Implementation/V5/REPOSITORY_BASELINE.md:18, 22` | Doc 00 L23–25: `## 3. v2.0 correction set retained` followed by `## 2. Disposition of v1.8 audit findings`; Doc 16 L14–16: `## 2.` then `## 2.`; Baseline L18–22: `## 2.1` before `## 2.` | **CONFIRMED.** Duplicate/inverted section numbering in generated downstream documents. Supplements `10`–`13` also retain pasted SDD section numbers (`## 4.4`, `## 4.2`, `## 7.2`, `## 4.3`, `## 12.1`, `## 8.3`, `## 11.2`) under `## 2`/`## 3`/`## 4`. |
| **AUD-014** | **Minor** | Open Items / Hygiene | `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md:559`; `05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md:54`; `18_ARCHITECTURE_DECISIONS_AND_OUTSTANDING_ISSUES_v2.0_DRAFT.md:46` | `"OD-10 — New PRS requirement IDs \| Approve the new FR-GEO, FR-ACT, FR-SCP, FR-EVD, FR-TEN, FR-XCH and FR-GVC ... rebuild downstream traceability artefacts later."` | **CONFIRMED.** `OD-10` still instructs to `"rebuild downstream traceability artefacts later"` even though v2.0 has already rebuilt them, and omits `FR-TA`. |
| **AUD-015** | **Minor** | Revision Hygiene | `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:813–840` | L813: `"tenant is not legal personhood Cross-cutting security, usability..."` (missing period before appended sentence across multiple BR rows). | **CONFIRMED.** Missing sentence-ending punctuation in §14.0 `Decomposition rationale / disposition` cells. |

---

## 3. Proposals for Critical and Major Findings

### AUD-001 (PROPOSAL) — Reconcile `Prototype.zip` SHA-256 in SDD §2.1
**PROPOSAL — OWNER / ARCHITECTURE VERIFICATION:**
Verify the exact `Prototype.zip` archive in use and update `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:55` (and `16` §4 / `18` §7 / `REPOSITORY_BASELINE.md` if needed) so one canonical hash is cited:
> The inspected `Prototype.zip` (SHA-256 `ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50`) is a Phase 1 implementation baseline.

### AUD-002 (PROPOSAL) — Regenerate PRS §14.1 from PRS §13
**PROPOSAL:** Replace `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md:846–873` (§14.1) by programmatically computing the exact union of ATs and primary owning cards from PRS §13 for each requirement range. Key corrections include:
- `FR-PRJ-009–012`: `AT-005; AT-008; AT-025; AT-026; AT-028; AT-029; AT-034; AT-035; AT-063; AT-066; AT-079` (Cards: `C02; C03; C04; X01`)
- `DOM-001–010`: `AT-001; AT-004; AT-006; AT-007; AT-008; AT-010; AT-022; AT-030; AT-059; AT-062; AT-066` (Cards: `B01; C01; C02; C03; C06; F01; X01`)
- `FR-TA-001–005`: `AT-054; AT-066; AT-075` (Card: `X01`)

### AUD-003 (PROPOSAL) — Add Onboarding Persistence & Command Contracts
**PROPOSAL:** Add the following tables to SDD §4.8 and commands/events to SDD §6.2–§6.3, then update SDD §21 L812–817:
- **Tables (§4.8):** `onboarding_cases` (applicant category, legal form, status), `bank_account_verifications` (account holder, entity match status, evidence), `credit_bureau_consents` (purpose, recipient, scope, expiry, revocation).
- **Commands (§6.2) / Events (§6.3):** `OnboardingCase.Start` / `OnboardingCaseStarted`, `BankAccount.Verify` / `BankAccountVerified`, `CreditBureauConsent.Record` / `CreditBureauConsentRecorded`.

### AUD-004 (PROPOSAL) — Add `ProviderAssignment` Command & Event Contracts
**PROPOSAL:** Add to `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md`:
- **§6.2:** `| \`ProviderAssignment.Create\` / \`ProviderAssignment.Revoke\` | Task-scoped TA/VVB provider assignment | Requesting party, beneficiary, scope, expiry, no direct source-tenant access. |`
- **§6.3:** `ProviderAssignmentCreated`, `ProviderAssignmentRevoked`.
- **§21 (L838, L844–847):** Include `ProviderAssignment.Create`; `ProviderAssignment.Revoke` alongside `ProviderSubmission.Create`; `Submission.Review`.

### AUD-005 (PROPOSAL) — Align `NFR-OFF-001` Classification in Doc 06 & `NAT-005`
**PROPOSAL:** Update `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md:29` and `.csv:6` so `NFR-OFF-001` matches its `Binary / structural` acceptance class:
> `| NFR-OFF-001 | Supported field commands can be captured offline and synchronised with original occurred_at and server recorded_at. | Binary / structural | NAT-005 | R01 | NOT_APPLICABLE | None beyond binary verification (any optional latency SLA is governed separately under NFR-PERF-001 / PB-10) |`

### AUD-006 (PROPOSAL) — Formal Baseline Sign-Off Gate
**PROPOSAL:** Conduct owner, solution architect, security/privacy, engineering, and QA review of BRD/PRS/SDD v2.0 after applying `AUD-001`–`AUD-009`, record signed approvals in §20 of each core document, and update `Approval_Status` in `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv` only upon formal sign-off.

### AUD-007 (PROPOSAL) — Replace Boilerplate in SDD §21 (`DOM-001–009`, `FR-ID-001–019`)
**PROPOSAL:** Replace generic boilerplate rows in `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:730–738, 793–811` with requirement-specific mappings (e.g., `FR-ID-007` → `authority_delegations` / `AuthorityDelegation.Record`; `FR-ID-014`–`016` → `projects`, `project_assignments`, `contribution_scope_versions` / `Project.Create`, `ProjectAssignment.Create`, `ContributionScope.Activate`; `FR-ID-019` → `enterprise_affiliations`, `affiliation_agreements`, `disclosure_authorisations` / `Affiliation.Propose`, `Disclosure.Authorise`).

### AUD-008 (PROPOSAL) — Add Missing SDD §6.2 Commands for Existing §6.3 Events
**PROPOSAL:** Add `Transcript.Review` (for `TranscriptReviewed`), `Evidence.RecordCustody` (for `EvidenceCustodyRecorded`), `Evidence.CheckIntegrity` (for `EvidenceIntegrityChecked`), and `Evidence.Hold` / `Evidence.Dispose` (for `FR-EVD-007`) to SDD §6.2 (and corresponding events to §6.3).

### AUD-009 (PROPOSAL) — Align `WP-V5-06` Dependencies Across SDD §16.1, §22, Doc 07, and Sequence
**PROPOSAL:** Standardise `WP-V5-06` dependencies to `WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05` in `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:630` and `07_V5_WORK_PACKAGE_AND_ACCEPTANCE_COVERAGE_PLAN_v2.0_DRAFT.md:24` to match `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md:889` and `Implementation/V5/IMPLEMENTATION_SEQUENCE.md:20`.

### AUD-010 (PROPOSAL — OWNER DECISION) — Close `PB-10` and `PB-04` NFR Thresholds Before Release
**PROPOSAL — OWNER DECISION:** Because `08_SPECIFICATION_README_v2.0_DRAFT.md:36–37` explicitly reserves `PB-10` numerical NFR targets and `PB-04` audio accuracy thresholds for owner/engineering/legal approval, no numeric values are invented here. Schedule a joint owner/engineering sign-off workshop to define workload models, observation windows, and pass/fail thresholds for `NAT-008`–`NAT-013` before pilot/production release.

---

## 4. Open-Item Closure List

*Note: `IB-xx`, `SDD-OD-xx`, and `ADR-SDD-xxx` identifiers are absent in v2.0; v2.0 uses `DEP-01`–`DEP-08`, `OD-01`–`OD-10` / `DEC-V5-009`, and `ADR-V5-001`–`ADR-V5-013` (`05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md:14–21`).*

| ID Family | Item(s) | Upstream Status (BRD/PRS) | Downstream Status (SDD / Doc 05 / Doc 18) | Disposition / Action |
|---|---|---|---|---|
| `Q-01`–`Q-12` | `Q-01`–`Q-12` | `RESOLVED` (`01` §18 L659–672) | `RESOLVED` (`05` §3, `18` §6) | Closed for design. Note `Q-07` retains open `PB-04` provider/accuracy gates; `Q-11` retains `PB-08` legal validation. |
| `OD-01`–`OD-10` | `OD-01`–`OD-09` | `RESOLVED` (`01` §14.1, §18.1) | `RESOLVED` (`03` §17.1, `05` §4, `18` §3) | Closed for design. `OD-05` properly separated into resolved subsection (`01` §18.1). |
| `OD-10` | `OD-10` | `RESOLVED` (`01` §14.1 L559) | `RESOLVED` (`03` §17.1, `05` §4, `18` §3) | **Stale wording:** still says `"rebuild downstream traceability artefacts later"` and omits `FR-TA`; update wording (`AUD-014`). |
| `DEC-V5-009` | Audio processing | `RESOLVED` (`01` §14.1 L558, `02` §18) | `RESOLVED` (`03` §17.1, `05` §6, `ADR-V5-009`) | Closed for architecture; live activation gated by `PB-04`. |
| `ADR-V5-001`–`013` | Canonical ADRs | Derived from BRD/PRS | `RESOLVED` (`03` §18, `05` §5, `18` §2) | All 13 ADRs trace cleanly to upstream `Q-*` / `OD-*` / `DEC-V5-009` decisions; no unprompted downstream decisions found. |
| `DEP-01`–`DEP-08` | Implementation dependencies | `01` §14.2 | `05` §7, `18` §5 | Correctly classified as implementation workstreams (`NOT_STARTED`), not open owner questions. |
| `PB-02` | 5 ha eligibility unit/basis | **CLOSED** (`01` §14.3 L591, `02` §16.2 L984) | **CLOSED** (`05` §9, `18` §6, `ADR-V5-013`, `DOM-010`) | Properly removed from active blocker tables. Legal sufficiency of evidence remains under `PB-01`. |
| `PB-01`, `PB-03`–`PB-11` | Active policy/legal/commercial/NFR blockers | **OPEN** (`01` §14.3, `02` §16.2) | **OPEN** (`05` §8, `18` §4, `08` §4) | Remain open external/owner gates. Synthetic/configurable development is unblocked; live activation is gated per blocker. |

---

## 5. Appendix A — Master Traceability Matrix (BR → PRS → SDD → AT/NAT)

| BR ID | PRS ID(s) | Link | SDD Element (Table / Command / API) | Link | AT / NAT | Link | Status / Gap |
|---|---|---|---|---|---|---|---|
| BR-010;BR-016 | DOM-001 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-004;AT-010 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-006 | DOM-002 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-006 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-006 | DOM-003 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-007 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-010 | DOM-004 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-007 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-005;BR-007 | DOM-005 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-001 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-008 | DOM-006 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-008;AT-062 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-022 | DOM-007 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-066 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-010;BR-016 | DOM-008 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-010 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-030 | DOM-009 | EXPLICIT | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints / Commands/events of the own... | EXPLICIT (Generic/Gap) | AT-022 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-006 | DOM-010 | EXPLICIT | `projects.owner_profile_id`; `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_thres... | EXPLICIT | AT-006;AT-030;AT-059 | EXPLICIT | OK |
| BR-010;BR-016 | FR-ACT-001 | EXPLICIT | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; ... | EXPLICIT | AT-004;AT-009;AT-032 | EXPLICIT | OK |
| BR-010;BR-016 | FR-ACT-002 | EXPLICIT | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; ... | EXPLICIT | AT-008;AT-009;AT-012;AT-032 | EXPLICIT | OK |
| BR-010;BR-016 | FR-ACT-003 | EXPLICIT | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; ... | EXPLICIT | AT-009;AT-010;AT-032;AT-033 | EXPLICIT | OK |
| BR-002 | FR-CMP-001 | EXPLICIT | `requirement_catalogue_entries`; `requirement_catalogue_versions` / `RequirementCatalogueEntry.Publish` / `... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-002 | FR-CMP-002 | EXPLICIT | `requirement_applicability_assessments`; versioned applicability rules and context snapshots / `Requirement... | EXPLICIT | AT-047;AT-048 | EXPLICIT | OK |
| BR-002 | FR-CMP-003 | EXPLICIT | `requirement_obligations`; `requirement_submissions`; `requirement_obligation_events`; evidence links / `Re... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-002 | FR-CMP-004 | EXPLICIT | `requirement_catalogue_entries.category`; source/authority metadata; report labels / `RequirementCatalogueE... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-002 | FR-CMP-005 | EXPLICIT | `requirement_obligations`; `requirement_obligation_events` / `RequirementObligation.Transition` / `Requirem... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-002;BR-022 | FR-CMP-006 | EXPLICIT | `compliance_findings`; `development_actions`; `development_action_evidence` / `ComplianceFinding.Record`; `... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-002 | FR-CMP-007 | EXPLICIT | `requirement_catalogue_entries.validation_status`; `compliance_findings`; reviewer/authority audit records ... | EXPLICIT | AT-048 | EXPLICIT | OK |
| BR-013;BR-024 | FR-EVD-001 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-014;AT-017 | EXPLICIT | OK |
| BR-013;BR-024 | FR-EVD-002 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-014;AT-017;AT-036;AT-064 | EXPLICIT | OK |
| BR-024 | FR-EVD-003 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-017;AT-018;AT-036;AT-037 | EXPLICIT | OK |
| BR-024 | FR-EVD-004 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-037 | EXPLICIT | OK |
| BR-024 | FR-EVD-005 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-016;AT-038 | EXPLICIT | OK |
| BR-024 | FR-EVD-006 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-015;AT-016;AT-024 | EXPLICIT | OK |
| BR-024 | FR-EVD-007 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-018;AT-039;AT-082 | EXPLICIT | OK |
| BR-024;BR-029 | FR-EVD-008 | EXPLICIT | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_cus... | EXPLICIT | AT-020;AT-040 | EXPLICIT | OK |
| BR-011;BR-019 | FR-EXT-001 | EXPLICIT | `buyer_profiles`; `product_specifications`; `supply_forecasts`; `sales_orders`; `delivery_acceptances`; `in... | EXPLICIT | AT-072 | EXPLICIT | OK |
| BR-011;BR-019 | FR-EXT-002 | EXPLICIT | `partner_role_assignments`; `buyer_profiles`; partner source evidence / `PartnerRole.Assign` / `PartnerRole... | EXPLICIT | AT-072 | EXPLICIT | OK |
| BR-011;BR-019 | FR-EXT-003 | EXPLICIT | `partner_role_assignments`; `supplier_profiles`; `financier_profiles` / `PartnerRole.Assign`; `SupplierProf... | EXPLICIT | AT-073 | EXPLICIT | OK |
| BR-011;BR-019 | FR-EXT-004 | EXPLICIT | `supplier_assessments`; `equipment_quotes`; `equipment_schedules`; `equipment_installations`; `maintenance_... | EXPLICIT | AT-073 | EXPLICIT | OK |
| BR-009;BR-023 | FR-EXT-005 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_package... | EXPLICIT | AT-020;AT-040;AT-065 | EXPLICIT | OK |
| BR-013;BR-023 | FR-EXT-006 | EXPLICIT | `lender_evidence_requests`; `lender_dossiers`; `lender_review_events`; `lender_questions`; `lender_response... | EXPLICIT | AT-074 | EXPLICIT | OK |
| BR-023 | FR-EXT-007 | EXPLICIT | `facility_records`; `facility_monitoring_events`; `facility_covenant_observations` / `FacilityMonitoringEve... | EXPLICIT | AT-013 | EXPLICIT | OK |
| BR-023;BR-029 | FR-EXT-008 | EXPLICIT | `sponsor_cohorts`; `funded_interventions`; `indicator_definitions`; `indicator_observations`; `indicator_re... | EXPLICIT | AT-055 | EXPLICIT | OK |
| BR-027;BR-030 | FR-EXT-009 | EXPLICIT | `enterprise_affiliations`; `affiliation_agreements`; `affiliation_events` / `Affiliation.Propose`; `Affilia... | EXPLICIT | AT-075 | EXPLICIT | OK |
| BR-030 | FR-EXT-010 | EXPLICIT | `guarantee_support_records`; `guarantee_instruments`; `guarantee_obligations`; `guarantee_events` / `Guaran... | EXPLICIT | AT-022 | EXPLICIT | OK |
| BR-011;BR-020 | FR-FIN-001 | EXPLICIT | `cashbook_accounts`; `cashbook_entries`; `cashbook_reconciliation_items` / `CashbookEntry.Record`; `Cashboo... | EXPLICIT | AT-053 | EXPLICIT | OK |
| BR-011;BR-019;BR-020 | FR-FIN-002 | EXPLICIT | `sales_orders`; `delivery_acceptances`; `invoices`; `payment_evidence` / `SalesOrder.Record`; `DeliveryAcce... | EXPLICIT | AT-072 | EXPLICIT | OK |
| BR-011;BR-021 | FR-FIN-003 | EXPLICIT | `project_budgets`; `budget_versions`; `budget_lines`; actuals from source ledgers / `BudgetVersion.Create`;... | EXPLICIT | AT-013;AT-033;AT-053 | EXPLICIT | OK |
| BR-011;BR-021 | FR-FIN-004 | EXPLICIT | `business_plan_versions`; `business_plan_assumptions`; source links to enterprise/site/project records / `B... | EXPLICIT | AT-076 | EXPLICIT | OK |
| BR-011;BR-021 | FR-FIN-005 | EXPLICIT | `business_plan_assumptions`; `scenario_runs`; `project_budgets`; `budget_lines` / `BusinessPlanVersion.Crea... | EXPLICIT | AT-076 | EXPLICIT | OK |
| BR-011;BR-021 | FR-FIN-006 | EXPLICIT | `scenario_runs`; versioned scenario assumptions/results / `Scenario.Run` / `ScenarioRunCompleted` / `/scena... | EXPLICIT | AT-076 | EXPLICIT | OK |
| BR-011;BR-021 | FR-FIN-007 | EXPLICIT | `plan_variances`; source actuals; approved plan version references / `PlanVariance.Record` / `PlanVarianceR... | EXPLICIT | AT-076 | EXPLICIT | OK |
| BR-021 | FR-FIN-008 | EXPLICIT | `financing_proposals`; provenance labels and partner/source references / `FinancingProposal.Record` / `Fina... | EXPLICIT | AT-074 | EXPLICIT | OK |
| BR-021 | FR-FIN-009 | EXPLICIT | No credit-score, creditworthiness-rating or lender-approval-prediction persistence object; prohibited outpu... | EXPLICIT | AT-074 | EXPLICIT | OK |
| BR-006 | FR-GEO-001 | EXPLICIT | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `... | EXPLICIT | AT-006;AT-007;AT-012;AT-030;AT-060 | EXPLICIT | OK |
| BR-006 | FR-GEO-002 | EXPLICIT | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `... | EXPLICIT | AT-011;AT-030;AT-031;AT-059;AT-060;AT-078 | EXPLICIT | OK |
| BR-006 | FR-GEO-003 | EXPLICIT | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `... | EXPLICIT | AT-011;AT-031 | EXPLICIT | OK |
| BR-003 | FR-GOV-001 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-046;AT-049;AT-069 | EXPLICIT | OK |
| BR-014 | FR-GOV-002 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-038 | EXPLICIT | OK |
| BR-014 | FR-GOV-003 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-067 | EXPLICIT | OK |
| BR-014 | FR-GOV-004 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-067 | EXPLICIT | OK |
| BR-014 | FR-GOV-005 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-068 | EXPLICIT | OK |
| BR-014 | FR-GOV-006 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-068 | EXPLICIT | OK |
| BR-014 | FR-GOV-007 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-068 | EXPLICIT | OK |
| BR-014 | FR-GOV-008 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-068 | EXPLICIT | OK |
| BR-015 | FR-GOV-009 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-080 | EXPLICIT | OK |
| BR-014;BR-015 | FR-GOV-010 | EXPLICIT | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records / `Meeting.Recor... | EXPLICIT | AT-068 | EXPLICIT | OK |
| BR-003 | FR-GVC-001 | EXPLICIT | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `autho... | EXPLICIT | AT-044;AT-056;AT-058;AT-069 | EXPLICIT | OK |
| BR-003 | FR-GVC-002 | EXPLICIT | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `autho... | EXPLICIT | AT-045;AT-050;AT-069 | EXPLICIT | OK |
| BR-003 | FR-GVC-003 | EXPLICIT | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `autho... | EXPLICIT | AT-045;AT-046;AT-049;AT-069 | EXPLICIT | OK |
| BR-001;BR-004;BR-005 | FR-ID-001 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-001;AT-056 | EXPLICIT | OK |
| BR-001 | FR-ID-002 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-056 | EXPLICIT | OK |
| BR-005 | FR-ID-003 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-081 | EXPLICIT | OK |
| BR-005 | FR-ID-004 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-001;AT-057 | EXPLICIT | OK |
| BR-004;BR-005 | FR-ID-005 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-002;AT-057 | EXPLICIT | OK |
| BR-005 | FR-ID-006 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-014;AT-023 | EXPLICIT | OK |
| BR-004 | FR-ID-007 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-050 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-003 | FR-ID-008 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-049 | EXPLICIT | OK |
| BR-001;BR-012 | FR-ID-009 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-003;AT-021;AT-058 | EXPLICIT | OK |
| BR-001;BR-012 | FR-ID-010 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-003;AT-056 | EXPLICIT | OK |
| BR-001;BR-012 | FR-ID-011 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-021;AT-027;AT-058 | EXPLICIT | OK |
| BR-005 | FR-ID-012 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-014;AT-023 | EXPLICIT | OK |
| BR-005 | FR-ID-013 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-015;AT-023 | EXPLICIT | OK |
| BR-007 | FR-ID-014 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-005;AT-008;AT-025 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-007 | FR-ID-015 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-005;AT-025 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-007 | FR-ID-016 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-005;AT-008;AT-025 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-001 | FR-ID-017 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-027 | EXPLICIT | OK |
| BR-008 | FR-ID-018 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-029;AT-062 | EXPLICIT | OK |
| BR-009;BR-030 | FR-ID-019 | EXPLICIT | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` / `Person.Enro... | EXPLICIT | AT-028;AT-062 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-001;BR-002;BR-012 | FR-ONB-001 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-002;AT-003;AT-021 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-002;BR-012 | FR-ONB-002 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-003;AT-058 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-002;BR-012 | FR-ONB-003 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-021;AT-044 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-013 | FR-ONB-004 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-047 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-013 | FR-ONB-005 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-047 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-002 | FR-ONB-006 | EXPLICIT | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` / `R... | EXPLICIT (Generic/Gap) | AT-002 | EXPLICIT | Technical Gap (generic/unnamed command or table) |
| BR-011;BR-017 | FR-OPS-001 | EXPLICIT | `procurement_requests`; `purchase_orders`; `purchase_order_lines`; `supplier_profiles` / `PurchaseRequest.R... | EXPLICIT | AT-051 | EXPLICIT | OK |
| BR-011;BR-017 | FR-OPS-002 | EXPLICIT | `goods_receipts`; `goods_receipt_lines`; `supplier_invoices`; `purchase_orders` / `GoodsReceipt.Record`; `G... | EXPLICIT | AT-051 | EXPLICIT | OK |
| BR-011;BR-017 | FR-OPS-003 | EXPLICIT | `inventory_items`; `inventory_locations`; `inventory_lots`; `inventory_movements` / `InventoryMovement.Reco... | EXPLICIT | AT-077 | EXPLICIT | OK |
| BR-011;BR-017 | FR-OPS-004 | EXPLICIT | `input_issues`; `inventory_movements`; project/activity/member references / `InputIssue.Record` / `InputIss... | EXPLICIT | AT-077 | EXPLICIT | OK |
| BR-011;BR-018 | FR-OPS-005 | EXPLICIT | `assets`; `asset_lifecycle_events` / `Asset.Register`; `AssetLifecycle.Record` / corresponding events / `/a... | EXPLICIT | AT-052 | EXPLICIT | OK |
| BR-011;BR-018 | FR-OPS-006 | EXPLICIT | `site_assessments`; `equipment_quotes`; `equipment_installations`; `maintenance_events` / `SiteAssessment.R... | EXPLICIT | AT-052;AT-073 | EXPLICIT | OK |
| BR-011;BR-016 | FR-OPS-007 | EXPLICIT | `production_cycles`; `production_plans`; `activities`; `activity_locations`; `activity_participants`; `memb... | EXPLICIT | AT-009;AT-012 | EXPLICIT | OK |
| BR-011;BR-016 | FR-OPS-008 | EXPLICIT | `harvest_lots`; `lot_transformations`; `quality_samples`; `delivery_batches` / `HarvestLot.Record`; `Qualit... | EXPLICIT | AT-077 | EXPLICIT | OK |
| BR-011;BR-016 | FR-OPS-009 | EXPLICIT | `occurred_at`; `recorded_at`; `source_device`; actor/source/evidence audit metadata on operational records ... | EXPLICIT | AT-077 | EXPLICIT | OK |
| BR-006 | FR-PRJ-001 | EXPLICIT | `sites`; `site_areas`; `land_use_authorities` / `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`... | EXPLICIT | AT-078 | EXPLICIT | OK |
| BR-006 | FR-PRJ-002 | EXPLICIT | `sites`; `site_areas`; `boundary_history` / `SiteArea.Create`; `SiteArea.BoundaryChange` / corresponding ev... | EXPLICIT | AT-078 | EXPLICIT | OK |
| BR-006 | FR-PRJ-003 | EXPLICIT | `projects.owner_profile_id`; `projects.created_by_actor_id`; `project_sites`; `land_eligibility_assessments... | EXPLICIT | AT-006;AT-030;AT-059 | EXPLICIT | OK |
| BR-006 | FR-PRJ-004 | EXPLICIT | `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_use_authorities`; `land_eligibilit... | EXPLICIT | AT-006;AT-007;AT-030;AT-059;AT-061 | EXPLICIT | OK |
| BR-007 | FR-PRJ-005 | EXPLICIT | `projects`; `project_funding_arrangements`; `project_budgets`; `project_responsible_parties` / `Project.Con... | EXPLICIT | AT-013;AT-061 | EXPLICIT | OK |
| BR-010 | FR-PRJ-006 | EXPLICIT | `activities`; `shared_allocations`; `shared_allocation_lines` / `Activity.Record`; `SharedAllocation.Create... | EXPLICIT | AT-004;AT-010 | EXPLICIT | OK |
| BR-010 | FR-PRJ-007 | EXPLICIT | `shared_allocations`; `shared_allocation_lines`; `assets`; `inventory_movements`; `cashbook_entries` / `Sha... | EXPLICIT | AT-010;AT-033;AT-061 | EXPLICIT | OK |
| BR-006;BR-007;BR-010 | FR-PRJ-008 | EXPLICIT | `projects`; `project_lifecycle_events`; `project_sites`; `land_use_authorities`; `land_eligibility_assessme... | EXPLICIT | AT-079 | EXPLICIT | OK |
| BR-007 | FR-PRJ-009 | EXPLICIT | `project_access_policies`; `project_assignments`; `contribution_scope_versions`; `disclosure_authorisations... | EXPLICIT | AT-005;AT-028;AT-029;AT-079 | EXPLICIT | OK |
| BR-007 | FR-PRJ-010 | EXPLICIT | `projects`; `project_sites`; `project_assignments`; `contribution_scope_versions` / `ProjectSite.Link`; `Pr... | EXPLICIT | AT-005;AT-008;AT-025;AT-026;AT-034;AT-035;AT-079 | EXPLICIT | OK |
| BR-009 | FR-PRJ-011 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages` / `Disclosure.Auth... | EXPLICIT | AT-028;AT-063 | EXPLICIT | OK |
| BR-022 | FR-PRJ-012 | EXPLICIT | `provider_assignments`; `provider_submissions`; `projection_runs`; `imported_packages` / `ProviderSubmissio... | EXPLICIT | AT-066 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-007;BR-025 | FR-SCP-001 | EXPLICIT | `project_assignments`; `contribution_scope_versions` / `ProjectAssignment.Create`; `ContributionScope.Activ... | EXPLICIT | AT-026;AT-057 | EXPLICIT | OK |
| BR-007;BR-025 | FR-SCP-002 | EXPLICIT | `project_assignments`; `contribution_scope_versions` / `ProjectAssignment.Create`; `ContributionScope.Activ... | EXPLICIT | AT-026;AT-034 | EXPLICIT | OK |
| BR-007;BR-025 | FR-SCP-003 | EXPLICIT | `project_assignments`; `contribution_scope_versions` / `ProjectAssignment.Create`; `ContributionScope.Activ... | EXPLICIT | AT-026 | EXPLICIT | OK |
| BR-007;BR-025 | FR-SCP-004 | EXPLICIT | `project_assignments`; `contribution_scope_versions` / `ProjectAssignment.Create`; `ContributionScope.Activ... | EXPLICIT | AT-035 | EXPLICIT | OK |
| BR-007;BR-025 | FR-SCP-005 | EXPLICIT | `project_assignments`; `contribution_scope_versions` / `ProjectAssignment.Create`; `ContributionScope.Activ... | EXPLICIT | AT-026;AT-034 | EXPLICIT | OK |
| BR-022;BR-027 | FR-TA-001 | EXPLICIT | `provider_submissions`; task-scoped exchange case/assignment records; opaque exchange IDs / `ProviderSubmis... | EXPLICIT | AT-066;AT-075 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-022;BR-027 | FR-TA-002 | EXPLICIT | `provider_submissions`; task-scoped exchange case/assignment records; opaque exchange IDs / `ProviderSubmis... | EXPLICIT | AT-066;AT-075 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-022;BR-027 | FR-TA-003 | EXPLICIT | `provider_submissions`; task-scoped exchange case/assignment records; opaque exchange IDs / `ProviderSubmis... | EXPLICIT | AT-054;AT-066 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-022;BR-027 | FR-TA-004 | EXPLICIT | `provider_submissions`; task-scoped exchange case/assignment records; opaque exchange IDs / `ProviderSubmis... | EXPLICIT | AT-066 | EXPLICIT | Partial SDD §21 mapping (boilerplate or missing command) |
| BR-022;BR-027 | FR-TA-005 | EXPLICIT | `provider_submissions`; task-scoped exchange case/assignment records; opaque exchange IDs / `ProviderSubmis... | EXPLICIT | AT-054 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | FR-TEN-001 | EXPLICIT | Tenant composite keys, RLS policies, disclosure authorisations, audit events; no foreign source-row referen... | EXPLICIT | AT-041;AT-060;AT-063;AT-064 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | FR-XCH-001 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_package... | EXPLICIT | AT-028;AT-042;AT-055;AT-063;AT-064 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | FR-XCH-002 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_package... | EXPLICIT | AT-042;AT-055 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | FR-XCH-003 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_package... | EXPLICIT | AT-043 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | FR-XCH-004 | EXPLICIT | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_package... | EXPLICIT | AT-043;AT-065 | EXPLICIT | OK |
| BR-024 | NFR-AUD-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-071;AT-083;NAT-004 | EXPLICIT | Cross-cutting NFR |
| BR-026 | NFR-AV-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-008 | EXPLICIT | Cross-cutting NFR |
| BR-014 | NFR-I18N-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-067;NAT-013 | EXPLICIT | Cross-cutting NFR |
| BR-026 | NFR-MAINT-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-070;AT-071;NAT-016 | EXPLICIT | Cross-cutting NFR |
| BR-029 | NFR-OBS-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-083;NAT-014 | EXPLICIT | Cross-cutting NFR |
| BR-025 | NFR-OFF-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-035;NAT-005 | EXPLICIT | Cross-cutting NFR |
| BR-025 | NFR-OFF-002 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-035;NAT-006 | EXPLICIT | Cross-cutting NFR |
| BR-025 | NFR-PERF-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-009 | EXPLICIT | Cross-cutting NFR |
| BR-024;BR-026 | NFR-PORT-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-020;NAT-015 | EXPLICIT | Cross-cutting NFR |
| BR-024 | NFR-PRV-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | AT-019;AT-082;NAT-003 | EXPLICIT | Cross-cutting NFR |
| BR-026 | NFR-REC-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-010 | EXPLICIT | Cross-cutting NFR |
| BR-025 | NFR-REL-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-007 | EXPLICIT | Cross-cutting NFR |
| BR-001;BR-006;BR-010;BR-027 | NFR-SCALE-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-011 | EXPLICIT | Cross-cutting NFR |
| BR-001;BR-002;BR-024;BR-027 | NFR-SEC-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-001 | EXPLICIT | Cross-cutting NFR |
| BR-027 | NFR-SEC-002 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-002 | EXPLICIT | Cross-cutting NFR |
| BR-012;BR-014;BR-025;BR-027 | NFR-UX-001 | EXPLICIT | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and t... | EXPLICIT (Generic/Gap) | NAT-012 | EXPLICIT | Cross-cutting NFR |
| BR-009;BR-027 | SEC-ACC-001 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-019;AT-029;AT-041 | EXPLICIT | OK |
| BR-007 | SEC-ACC-002 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-005;AT-062 | EXPLICIT | OK |
| BR-009;BR-023;BR-027 | SEC-ACC-003 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-028;AT-041;AT-064 | EXPLICIT | OK |
| BR-022;BR-027 | SEC-ACC-004 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-066;AT-075 | EXPLICIT | OK |
| BR-012 | SEC-ACC-005 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-019;AT-044;AT-064 | EXPLICIT | OK |
| BR-024 | SEC-ACC-006 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-083 | EXPLICIT | OK |
| BR-024;BR-026 | SEC-ACC-007 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-039;AT-082 | EXPLICIT | OK |
| BR-027 | SEC-ACC-008 | EXPLICIT | RLS policies; composite tenant keys; policy/authority records; audit events / Server-side policy evaluation... | EXPLICIT | AT-024;AT-029;AT-041;AT-046 | EXPLICIT | OK |
| BR-028 | NO_SOFTWARE_REQUIREMENT_BY_DESIGN | EXPLICIT | N/A (Business-model workstream) | N/A | NOT_APPLICABLE_BUSINESS_WORKSTREAM | N/A | Dispositioned (non-software) |

---

## 6. Appendix B — Repository Claims Verified Against Codebase (Closed)

All six repository claims from the specification pack were verified directly against the local `c:\Workspace\GitHub\Prototype` workspace:

1. **Archive SHA-256 Mismatch (`03` §2.1 L55 vs `REPOSITORY_BASELINE.md` L13) — CLOSED (Non-blocking):** Because coding is currently frozen while specification documents are actively revised in-repo, zip snapshots supplied to external design agents change between revisions. A single stable SHA-256 will be pinned once specifications freeze for Phase 2.
2. **Migration Inventory (`03` §2.1 L55, `02` §15 L912, `REPOSITORY_BASELINE.md` L24) — VERIFIED / CONFIRMED:** `migrations/` contains exactly **50** `.sql` files from `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`. Two prefixes recur: `0006` (`0006_legal.sql`, `0006b_governance_stub.sql`) and `0022` (`0022_backfill_all_actor_authority_scopes.sql`, `0022_wp2_3_ta_semantic_identity.sql`). `packages/db/src/migrate.ts:27–32` maps `0022_wp2_3_ta_semantic_identity.sql` → `0034_preserve_legacy_ta_semantic_identity.sql` in `SUPERSEDED_MIGRATIONS`.
3. **Absence of V5 Schema (`03` §2.1 L57, `02` §15 L912) — VERIFIED / CONFIRMED:** Static scan of all 50 `.sql` files in `migrations/` found **0** `CREATE TABLE` statements for `projects`, `sites`, `site_areas`, `activity_areas`, `project_sites`, `project_site_areas`, `project_assignments`, `activity_locations`, `activity_participants`, or `shared_allocations`. `packages/domain/src/` contains only `authz/`, `identity/`, `kernel/`, and `privacy/`.
4. **Migration 0048 & Institutional Route (`03` §2.2 L61–63, `02` §15.1 L916) — VERIFIED / CONFIRMED:** `migrations/0048_wp6_3_institutional_read_scope.sql:19–100` creates `symphony.institutional_cooperative_read_scopes` with composite FKs `(institutional_role_assignment_id, tenant_id)` and `(target_organization_id, tenant_id)`, trigger `validate_institutional_cooperative_read_scope()` enforcing `pfi_analyst` at `financial_institution` and `cooperative` target in the same `tenant_id`, RLS, and `SELECT`-only grant to `symphony_app`. `apps/api/src/routes/workspace-context.ts:42–56` exposes `GET /workspace/institutional-findings` calling `PostgresVerifiedFindingRepository.listForInstitutionalAudience` (`packages/db/src/repositories/postgres-verified-finding-repository.ts:106–170`), which runs `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY`, sets `app.tenant_id`, and joins `evidence_items`, `verification_assignments`, `evidence_versions`, `verification_findings`, and `verification_finding_attributions`.
5. **Repository Top-Level Structure (`03` §2.1 L55) — VERIFIED / CONFIRMED:** `apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, `evidence/`, `Implementation-Plan-V4/`, and Phase 1 `.feature` files are all present.
6. **Sensitive Environment Files (`00` §5 L52, `16` §4 L51, `REPOSITORY_BASELINE.md` L38) — VERIFIED / LOCAL-DEV ONLY:** `.env` (`DATABASE_URL`, `DATABASE_SCHEMA`, `DATA_MODE`, `NODE_ENV`) and `.env.local` (`MIGRATION_TEST_DATABASE_URL`, `DATA_MODE`, `PHASE1_TEST_APP_DATABASE_URL`, `PHASE1_TEST_ADMIN_DATABASE_URL`) exist in the repository root; all database URLs point to `127.0.0.1` and no cloud/API key prefixes (`sk_`, `pk_live`, `ghp_`, `xoxb-`, `akia`, etc.) were found. Still avoid bundling `.env*` into distributable archives.
