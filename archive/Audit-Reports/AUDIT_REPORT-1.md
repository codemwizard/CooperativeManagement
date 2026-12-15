# Symphony V5 Core Reconciliation Pack (v1.8 DRAFT) — Pre-Phase 2 Audit Report

**Audit Date:** 2026-12-13  
**Audited Pack:** `SYMPHONY_V5_Core_Reconciliation_v1.8_DRAFT/` (read-only audit; no source documents or code modified)  
**Confirmed Scope:** User confirmed auditing `SYMPHONY_V5_Core_Reconciliation_v1.8_DRAFT` only (6 files: `01_SYMPHONY_BRD_v1.8_DRAFT.md`, `02_SYMPHONY_PRS_v1.8_DRAFT.md`, `03_SYMPHONY_SDD_v1.8_DRAFT.md`, `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv`, `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.md`, `V1.8_RECONCILIATION_AND_VALIDATION_NOTES.md`).  
**Authority Hierarchy:** BRD v1.8 → PRS v1.8 → SDD v1.8.  
**Priority Convention:** `P2` denotes a priority label (V5 product capability outside initial pilot journeys/KPIs), **not** "Phase 2".  
**Code Verification:** Excluded from this pass per instructions. All repository claims are catalogued in Section 6 for independent verification.

> **Note on prompt scope check:** `IB-xx`, `SDD-OD-xx`, and `ADR-SDD-xxx` do not exist in the v1.8 core reconciliation pack (they belong to separate unrevised downstream documents, as noted in `V1.8_RECONCILIATION_AND_VALIDATION_NOTES.md` L3 and L11). In this pack, the equivalent namespaces are `DEP-01`–`DEP-08`, `OD-01`–`OD-10` / `Q-01`–`Q-12`, and `ADR-V5-001`–`ADR-V5-013`.

---

## 1. Phase 2 Readiness Verdict

**Verdict: READY WITH CONDITIONS**

The v1.8 reconciliation pack resolves the major structural defects of earlier drafts: all 30 BRs are semantically decomposed (with `BR-028` explicitly dispositioned as a non-software business-model workstream), all 148 PRS requirements (114 FR, 10 DOM, 8 SEC-ACC, 16 NFR) have explicit SDD §21 rows, and the four principal domain corrections (no project at enrolment; read-only source-generated projections with no direct external tenant access; conditional legal-form onboarding branches; guarantee workflows as P2 with simulated inputs) plus the 5 ha creator-based contiguous core-site rule (`DOM-010`) are consistently expressed in narrative prose.

However, **Phase 2 implementation must not proceed to sign-off / baseline freeze until the Critical and Major blocking findings below are fixed**:

### Blocking Findings
1. **AUD-V18-001 (Critical — Contradiction):** `SDD §16.1` assigns guarantee workflows to `WP-V5-06`, while `SDD §22` and the MTM CSV assign `FR-EXT-010` (guarantee-support records) to `WP-V5-07` (with QA card `F01`).
2. **AUD-V18-002 (Critical — ID/Traceability Integrity):** `AT-059` (5 ha project-creator contiguous core-site eligibility) is wrongly attached to `FR-ONB-001` and onboarding business requirements (`BR-001`, `BR-002`, `BR-012`) across PRS §14.0, PRS §14.1, SDD §21, and MTM CSV, dragging QA card `C01` into onboarding.
3. **AUD-V18-003 (Major — Traceability Drift):** Five exact requirement-to-AT mismatches exist between authoritative PRS §13 and SDD §21 / MTM CSV (`DOM-010`, `FR-GEO-002`, `FR-ONB-001`, `FR-PRJ-009`, `FR-PRJ-010`).
4. **AUD-V18-004 (Major — SDD Contract Completeness):** Six commands cited in SDD §21 (`SiteArea.BoundaryChange`, `Meeting.Record`, `CompanyOfficer.Record`, `BoardResolution.Record`, `AuthorityDelegation.Record`, `SigningMandate.Record`) are missing from the canonical command catalogue (`SDD §6.2`), and seven events implied/cited by §21 (`LandEligibilityAssessed`, `SiteAreaBoundaryChanged`, `MeetingRecorded`, `CompanyOfficerRecorded`, `BoardResolutionRecorded`, `AuthorityDelegationRecorded`, `SigningMandateRecorded`) are missing from `SDD §6.3`.
5. **AUD-V18-005 (Major — SDD Persistence Inventory Integrity):** Three tables cited in `SDD §21` (`boundary_history`, `governance_profiles`, `policy_versions`) are missing from the canonical persistence inventory (`SDD §4.8`), and two tables (`partner_role_assignments`, `supply_forecasts`) are duplicated inside `SDD §4.8`.
6. **AUD-V18-006 (Major — SDD API Route Drift):** Ten route families cited in `SDD §21` do not appear literally in `SDD §11.1`/`§11.2`, and six route families in `SDD §11.1`/`§11.2` do not appear literally in `SDD §21` (e.g. `/projects/{id}/site-areas/*` vs `/projects/{id}/areas/*`).
7. **AUD-V18-007 (Major — Testability / Release Gates):** Four P0 NFRs (`NFR-AV-001`, `NFR-PERF-001`, `NFR-REC-001`, `NFR-SCALE-001`) have `TBD` numeric thresholds and two P1 NFRs (`NFR-UX-001`, `NFR-I18N-001`) have open approval-gated thresholds. These do not block synthetic-data coding, but **must** remain gated for pilot/production release.

*(Additionally, formal owner/architecture/QA/security approvals remain pending in BRD §20, PRS §20, and SDD §20, with leftover `v1.6` references in those sign-off tables — see `AUD-V18-009`.)*

---

## 2. Findings Table

| ID | Severity | Dimension | Confidence | Location | Evidence (exact quote, ≤2 lines) | Issue |
|---|---|---|---|---|---|---|
| **AUD-V18-001** | **Critical** | 1. Contradictions | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L615 vs L875; `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L69 | L615: `WP-V5-06 — Operations, finance and commercial workflows \| ... and guarantee workflow using simulated inputs. \| O01; F01` vs L875: `FR-EXT-005–010 ... affiliation and guarantee-support records; ... \| WP-V5-07` | Internal contradiction on work-package ownership of `FR-EXT-010` (guarantee workflow). `§16.1` places it in `WP-V5-06` (`F01`), while `§22` and MTM CSV L69 place it in `WP-V5-07` (still citing card `F01`). |
| **AUD-V18-002** | **Critical** | 2. ID Integrity / 3. Traceability | CONFIRMED | `02_SYMPHONY_PRS_v1.8_DRAFT.md` L728 vs L813, L814, L824, L854; `03_SYMPHONY_SDD_v1.8_DRAFT.md` L797; `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L114 | PRS L728: `\| AT-059 \| Project-creator contiguous 5-hectare eligibility \| FR-PRJ-003;FR-PRJ-004;FR-GEO-002;DOM-010 \| C01 \|` vs SDD L797: `\| FR-ONB-001 \| ... \| AT-002, AT-003, AT-021, AT-059 \|` | `AT-059` (5 ha project-initiation eligibility) does **not** cover `FR-ONB-001` in PRS §13, yet PRS §14.0 (`BR-001`, `BR-002`, `BR-012`), PRS §14.1 (`FR-ONB-001–006`), SDD §21 (`FR-ONB-001`), and MTM CSV L114 all attach `AT-059` and card `C01` to onboarding. |
| **AUD-V18-003** | **Major** | 3. Traceability | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L724, L763, L797, L820, L821 vs `02_SYMPHONY_PRS_v1.8_DRAFT.md` §13 | SDD L724: `DOM-010 ... \| AT-059` (omits `AT-006`, `AT-030`). SDD L820: `FR-PRJ-009 ... \| AT-005; AT-028; AT-029` (omits `AT-079`). SDD L821: `FR-PRJ-010 ... \| AT-005; AT-008; AT-025; AT-026; AT-034; AT-035` (omits `AT-079`). | Five exact AT mismatches between PRS §13 and SDD §21 (and propagated to MTM CSV): `DOM-010` omits `AT-006`/`AT-030`; `FR-GEO-002` omits `AT-078`; `FR-ONB-001` wrongly adds `AT-059`; `FR-PRJ-009` and `FR-PRJ-010` omit `AT-079` and cite ATs that do not list them in PRS §13. |
| **AUD-V18-004** | **Major** | 3. Traceability / Technical Contract | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L276–313 (§6.2), L316 (§6.3) vs L724, L765–777, L813–814 (§21) | SDD L724: `LandEligibility.Assess; Project.Activate / LandEligibilityAssessed; ProjectActivated` vs L316 (no `LandEligibilityAssessed`). L775: `CompanyOfficer.Record; BoardResolution.Record; AuthorityDelegation.Record; SigningMandate.Record` (absent from §6.2/§6.3). | Six commands cited in `SDD §21` are absent from `SDD §6.2` (`SiteArea.BoundaryChange`, `Meeting.Record`, `CompanyOfficer.Record`, `BoardResolution.Record`, `AuthorityDelegation.Record`, `SigningMandate.Record`), and seven events (`LandEligibilityAssessed`, `SiteAreaBoundaryChanged`, `MeetingRecorded`, `CompanyOfficerRecorded`, `BoardResolutionRecorded`, `AuthorityDelegationRecorded`, `SigningMandateRecorded`) are absent from `SDD §6.3`. |
| **AUD-V18-005** | **Major** | 3. Traceability / 5. Revision Hygiene | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L218, L221–222 (§4.8) vs L765–774, L813 (§21) | L218: `` `buyer_profiles`, `product_specifications`, `supply_forecasts`, `partner_role_assignments` ``; L221: `` `partner_role_assignments`, ... ``; L222: `` `supply_forecasts`, ... ``; L813: `` `boundary_history` ``. | Duplicate table entries in `SDD §4.8`: `partner_role_assignments` (L218, L221) and `supply_forecasts` (L218, L222). Conversely, three tables cited in `SDD §21` (`boundary_history` L813, `governance_profiles` L765–774, `policy_versions` L765–774) are missing from `SDD §4.8`. |
| **AUD-V18-006** | **Major** | 3. Traceability / API Contract | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L490–523 (§11.1–11.2) vs L728–838 (§21) | §11.1 L496: `` `/projects/{id}/sites/*`, `/projects/{id}/areas/*` `` vs §21 L815: `` `/projects/{id}/sites/*`; `/projects/{id}/site-areas/*` ``. | Route naming drift between `SDD §11.1/§11.2` and `SDD §21`. Ten routes in `§21` are absent from `§11` (`/buyers/*`, `/company-authority/*`, `/compliance/reports/*`, `/compliance/submissions/*`, `/enterprise-profiles/{id}/governance/*`, `/onboarding/*`, `/projects/{id}/funding/*`, `/projects/{id}/responsible-parties/*`, `/projects/{id}/site-areas/*`, `/sites/{id}/areas/*`), and six routes in `§11` are absent literally from `§21` (`/indicators/definitions/*`, `/indicators/observations/*`, `/projects/{id}/areas/*`, `/recipient/indicator-packages/*`, `/recipient/packages/*`, `/recipient/projections/*`). |
| **AUD-V18-007** | **Major** | 6. Testability | CONFIRMED | `02_SYMPHONY_PRS_v1.8_DRAFT.md` L603–608, L767–772 | L603: `NFR-AV-001 ... numerical SLO and exclusions remain TBD pending approval.` L604: `NFR-PERF-001 ... target values TBD pending approval.` L605: `NFR-REC-001 ... numerical RPO/RTO TBD pending approval.` L606: `NFR-SCALE-001 ... capacity target TBD pending approval.` | Six NFRs lack approved numeric pass/fail thresholds (`NFR-AV-001`, `NFR-PERF-001`, `NFR-REC-001`, `NFR-SCALE-001`, plus `NFR-UX-001` and `NFR-I18N-001`). While properly marked `NOT_YET_APPROVED` / `PB-10` under PRS §10.1, they block pilot/production release acceptance until signed by the owner. |
| **AUD-V18-008** | **Major** | 3. Traceability / QA Card Ownership | CONFIRMED | `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L41, L131–132, L137–138; `02_SYMPHONY_PRS_v1.8_DRAFT.md` §14.3 L894–896 | CSV L41: `DOM-010 \| WP=WP-V5-00 \| Card=DERIVED_FROM_ACCEPTANCE_CATALOGUE \| Cov=C01 \| ATs=AT-059`. CSV L131: `FR-PRJ-003 \| ... Card=C02 \| ATs=AT-006; AT-030; AT-059` (where `AT-059` is owned by `C01`). | MTM CSV `Primary_QA_Card` is inconsistent with `PRS §14.3` for multiple rows: `DOM-010` uses a placeholder string (`DERIVED_FROM_ACCEPTANCE_CATALOGUE`) instead of `C01`, and `FR-PRJ-003`/`FR-PRJ-004` list `C02` only while omitting `C01` (`AT-059`). |
| **AUD-V18-009** | **Minor** | 5. Revision Hygiene | CONFIRMED | `01_SYMPHONY_BRD_v1.8_DRAFT.md` L684, L686–687; `02_SYMPHONY_PRS_v1.8_DRAFT.md` L880, L940, L1006, L1043; `03_SYMPHONY_SDD_v1.8_DRAFT.md` L69 | BRD L684: `full v1.6 document approval pending`. PRS L1006: `Normative PRS v1.6 baseline for SDD`. SDD L69: `satisfy the v1.6 PRS`. PRS L880: `AT-056–071 are added in this revision.` | Stale `v1.6` references remain in normative headers/approval tables of v1.8 documents (8 instances total). Also, PRS L880 states only `AT-056–071` were added, omitting `AT-072–083` (unlike SDD §15.2 L595, which correctly lists `AT-072–081` and `AT-082–083`). |
| **AUD-V18-010** | **Minor** | 5. Revision Hygiene / Heading Numbering | CONFIRMED | `02_SYMPHONY_PRS_v1.8_DRAFT.md` L532–538 | L532: `## 8.5 Privacy and evidence disclosure` followed directly by L538: `## 8.7 Security and access requirements` | Missing section number `§8.6` in PRS §8 (jumps from `8.5` to `8.7`). |
| **AUD-V18-011** | **Minor** | 4. Open Items / Structural Hygiene | CONFIRMED | `01_SYMPHONY_BRD_v1.8_DRAFT.md` L579, L670; `02_SYMPHONY_PRS_v1.8_DRAFT.md` L972 | BRD L579: `\| PB-02 \| CLOSED — project-creating entity and one contiguous qualifying core site... \|`. BRD L670: `\| OD-05 \| What is the 5 ha eligibility unit and calculation basis? \| RESOLVED... \|` | `PB-02` remains inside the "Policy, legal, commercial and release blockers" table even though it is `CLOSED`. Similarly, `OD-05` is appended as a row inside the `Q-01`–`Q-12` table in BRD §18 rather than given a `Q-13` ID. |
| **AUD-V18-012** | **Minor** | 5. Revision Hygiene (CSV Format) | CONFIRMED | `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L1–179 | `Approval_Status`: `DRAFT` (148 PRS rows) vs `DRAFT_OWNER_REVIEW_REQUIRED` (30 BR rows). `Acceptance_IDs`: semicolon-delimited on `FR-PRJ-003` (`AT-006; AT-030; AT-059`) vs comma-delimited on `FR-ONB-001` (`AT-002, AT-003, AT-021, AT-059`). | Minor CSV schema normalization issues: mixed delimiters (`;` vs `,`) in `Acceptance_IDs`, inconsistent `Approval_Status` enum values, and leading UTF-8 BOM on column 1 (`Record_Type`). |
| **AUD-V18-013** | **Minor** | 3. Traceability (Structural Note) | CONFIRMED | `03_SYMPHONY_SDD_v1.8_DRAFT.md` L709–863 (§21) vs L1–708 | SDD §21 L711: `For functional requirements, the table identifies the concrete domain/persistence elements, commands/events and API/query contract.` | Unlike earlier drafts, **SDD v1.8 DOES carry requirement IDs** in §21 (148/148 PRS IDs mapped; no Technical Gaps where a requirement has prose only). However, prose sections §1–§20 still contain no inline requirement IDs, and `Package.Import` (§6.2 L310) appears only grouped with `Package.Issue` in §21 as `Package.Issue/Import`. |
| **AUD-V18-014** | **Minor** | 2. ID Integrity / 5. Revision Hygiene | CONFIRMED | `01_SYMPHONY_BRD_v1.8_DRAFT.md` L558; `02_SYMPHONY_PRS_v1.8_DRAFT.md` L664, L1020; `03_SYMPHONY_SDD_v1.8_DRAFT.md` L642, L672 | BRD L558: `\| DEC-V5-009 — Governance audio processing \|` vs SDD L672: `\| ADR-V5-009 \| Audio processing is server-side only \|` | Only one `DEC-V5-*` identifier (`DEC-V5-009`) exists across the pack, while `SDD §18` uses `ADR-V5-001`–`013`. Also `PRS §5` uses repeated table headers (`ID`) across subtables L123, L162, L176, L201, L226, L243, L262, L281, L304, L314 (intentional per validation notes, noted for parser awareness). |
| **AUD-V18-015** | **Minor** | 3. Traceability | CONFIRMED | `01_SYMPHONY_BRD_v1.8_DRAFT.md` L495; `02_SYMPHONY_PRS_v1.8_DRAFT.md` L840; `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L29 | BRD L495: `\| BR-028 \| Commercial sustainability \| Preserve the commercial model as a business-model workstream... \|` | `BR-028` has no software requirement (`NO_SOFTWARE_REQUIREMENT_BY_DESIGN`) and no acceptance test. This is **intentional** by design per BRD/PRS/MTM and not an error, but is flagged here for completeness as the sole BR without downstream software coverage. |

---

## 3. Proposed Corrections for Critical and Major Findings

*(All entries below are **PROPOSALS** for owner/architecture/QA approval — no canonical documents were edited.)*

### Proposal for AUD-V18-001 (Critical — `FR-EXT-010` WP Ownership)
**PROPOSAL – SPEC CORRECTION:** Align `SDD §16.1` L615 and L616 with `SDD §22` L874–875 (recommended because `FR-EXT-010` is explicitly split into `WP-V5-07` in both `§22` and `MTM_MD` L30, and `V1.8_RECONCILIATION_AND_VALIDATION_NOTES.md` L10).
- **Replace `SDD §16.1` L615:**
  ```markdown
  | WP-V5-06 — Operations, finance and commercial workflows | Compliance catalogue/obligations/actions, procurement, inventory, assets, production, lots, buyer/supplier operational records (`FR-EXT-001–004`), cashbook, and business plans. | O01; F01; P01 | WP-V5-02; WP-V5-03; WP-V5-04 |
  ```
- **Replace `SDD §16.1` L616:**
  ```markdown
  | WP-V5-07 — Controlled exchange and institutional/provider workflows | Source-side projections, snapshot packages, recipient imports, indicator aggregation, TA/VVB/lender requests, affiliation and guarantee-support records (`FR-EXT-005–010`) using simulated inputs, and returned submissions. | X01; F01 (for `AT-022` guarantee-support verification) | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 |
  ```

### Proposal for AUD-V18-002 (Critical — Remove `AT-059` from Onboarding)
**PROPOSAL – SPEC CORRECTION:** Remove `AT-059` from all onboarding mappings where it does not apply:
- `02_SYMPHONY_PRS_v1.8_DRAFT.md` L813 (`BR-001`): delete `;AT-059`.
- `02_SYMPHONY_PRS_v1.8_DRAFT.md` L814 (`BR-002`): delete `;AT-059`.
- `02_SYMPHONY_PRS_v1.8_DRAFT.md` L824 (`BR-012`): delete `;AT-059`.
- `02_SYMPHONY_PRS_v1.8_DRAFT.md` L854 (`FR-ONB-001–006`): delete `; AT-059`.
- `03_SYMPHONY_SDD_v1.8_DRAFT.md` L797 (`FR-ONB-001`): change `AT-002, AT-003, AT-021, AT-059` → `AT-002, AT-003, AT-021`.
- `04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` L114 (`FR-ONB-001`): change `Acceptance_IDs` to `AT-002; AT-003; AT-021`, and `Primary_QA_Card` / `QA_Card_Coverage` from `B01;B02;C01` → `B01;B02`.

### Proposal for AUD-V18-003 (Major — Reconcile 5 AT/NAT Mismatches)
**PROPOSAL – SPEC CORRECTION:** Regenerate `SDD §21` col 7 (`Acceptance test(s)`) directly from `PRS §13` col 3 (`Requirement IDs`):
- `DOM-010` (`SDD L724`): `AT-006; AT-030; AT-059` (currently missing `AT-006`, `AT-030`).
- `FR-GEO-002` (`SDD L763`): `AT-011; AT-030; AT-031; AT-059; AT-060; AT-078` (currently missing `AT-078`).
- `FR-ONB-001` (`SDD L797`): `AT-002; AT-003; AT-021` (remove `AT-059`).
- `FR-PRJ-009` (`SDD L820`): add `AT-079`; either add `FR-PRJ-009` to PRS §13 rows `AT-005`/`AT-028`/`AT-029` OR remove those three from `SDD L820`.
- `FR-PRJ-010` (`SDD L821`): add `AT-079`; either add `FR-PRJ-010` to PRS §13 rows `AT-005`/`AT-008`/`AT-025`/`AT-026`/`AT-034`/`AT-035` OR remove them from `SDD L821`.

### Proposal for AUD-V18-004 (Major — Missing Commands & Events in SDD §6.2/§6.3)
**PROPOSAL – SCHEMA/COMMAND ADDITION:**
- Add to `SDD §6.2` command catalogue:
  ```markdown
  | `SiteArea.BoundaryChange` | Site area geometry revision | Tenant, existing area, effective date, reason, evidence; preserves prior geometry in `boundary_history`. |
  | `Meeting.Record` | Governance meeting record | Legal-form governance profile, attendees, quorum basis, agenda, minutes and source evidence. |
  | `CompanyOfficer.Record` | Company director/secretary/BO appointment | Company legal-form profile, identity evidence, role, effective period; restricted BO visibility. |
  | `BoardResolution.Record` | Company board resolution | Company quorum/mandate, version, effective date, source evidence; never uses cooperative office authority. |
  | `AuthorityDelegation.Record` | Delegated company/owner authority | Grantor mandate, delegate, scope/limits, effective period and revocation. |
  | `SigningMandate.Record` | Company signing mandate | Amount/subject limits, signatories, source resolution, effective period. |
  ```
- Add to `SDD §6.3` events list (L316):
  `LandEligibilityAssessed`, `SiteAreaBoundaryChanged`, `MeetingRecorded`, `CompanyOfficerRecorded`, `BoardResolutionRecorded`, `AuthorityDelegationRecorded`, `SigningMandateRecorded`.

### Proposal for AUD-V18-005 (Major — SDD §4.8 Persistence Inventory)
**PROPOSAL – SCHEMA/TABLE UPDATE:**
1. Delete duplicate `partner_role_assignments` from `SDD §4.8` L218 (retain on L221) and delete duplicate `supply_forecasts` from L222 (retain on L218).
2. Add missing rows to `SDD §4.8`:
   ```markdown
   | `boundary_history` | Tenant-local append-only | Immutable history of `site_areas` geometry/boundary revisions with actor, time, reason and evidence. |
   | `governance_profiles` | Tenant-local | Legal-form-specific governance profiles, quorum/authority rules and office definitions. |
   | `policy_versions` | Tenant-local immutable versions | Versioned platform policies activated via `Policy.Activate` with source decision, scope, precedence and effective period. |
   ```

### Proposal for AUD-V18-006 (Major — SDD §11 vs §21 Route Families)
**PROPOSAL – SPEC CORRECTION:** Standardize route families across `SDD §11.1`/`§11.2` and `SDD §21`:
- Canonicalize `/projects/{id}/site-areas/*` vs `/projects/{id}/areas/*` (pick one — recommend `/projects/{id}/site-areas/*` to match table `project_site_areas`).
- Add missing route families to `SDD §11.1`: `/onboarding/*`, `/buyers/*`, `/compliance/submissions/*`, `/compliance/reports/*`, `/company-authority/*`, `/enterprise-profiles/{id}/governance/*`, `/projects/{id}/funding/*`, `/projects/{id}/responsible-parties/*`, `/sites/{id}/areas/*`.
- Expand wildcard shorthand in `SDD §21` for `FR-EXT-008` (`/indicators/definitions/*`; `/indicators/observations/*`) and `FR-XCH-002`/`003`/`004` (`/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`).

### Proposal for AUD-V18-007 (Major — Provisional NFR Baselines)
**PROPOSAL – OWNER DECISION** *(note: PRS §10.1 and `PB-10` explicitly reserve numeric approval for the owner; the values below are non-normative starting points for discussion only, **not** approved thresholds)*:
- `NFR-AV-001` (pilot observation window): 99.0% monthly uptime excluding scheduled maintenance windows; **owner decision required**.
- `NFR-PERF-001` (representative pilot load): p95 API read ≤ 500 ms, p95 command write ≤ 1,000 ms, p95 projection run ≤ 5,000 ms; **owner decision required**.
- `NFR-REC-001` (backup/restore): RPO ≤ 24 h (daily encrypted backup), RTO ≤ 4 h (tested quarterly/pre-pilot); **owner decision required**.
- `NFR-SCALE-001` (pilot dataset): 4 cooperative tenants, 1,000 members, 200 projects, 1,500 sites/areas, 50,000 activities; **owner decision required**.
- `NFR-I18N-001`: **No numeric baseline proposed** — corpus, dialect/noise strata, and WER/BLEU/human-review acceptance remain explicitly reserved under `PB-04`.
- `NFR-UX-001`: **No numeric task-success rate proposed** — WCAG 2.1 AA for core web workflows may be adopted as the binary accessibility criterion; usability success rates require owner approval.

---

## 4. Traceability Matrix Summary (Appendix A)

The full 178-row canonical matrix resides in `SYMPHONY_V5_Core_Reconciliation_v1.8_DRAFT/04_MASTER_TRACEABILITY_MATRIX_v1.8_DRAFT.csv` (30 BR summary rows + 148 PRS requirement rows). **No PRS requirement is prose-only** (0 Technical Gaps). Below is the BR-level rollup showing explicit links and audit exceptions:

| BR ID | Title | Mapped PRS Count | Key SDD Components (`EXPLICIT` in §21) | AT / NAT Rollup | Audit Status |
|---|---|---|---|---|---|
| BR-001 | Enterprise and person identification | 9 | Identity & Enterprise; Onboarding; Cross-cutting | AT-001, 002, 003, 021, 027, 056, 058, ~~059~~; NAT-001, 011 | `EXPLICIT` — **fix AT-059** |
| BR-002 | Applicability-driven formalisation | 12 | Onboarding; Compliance Catalogue/Obligations | AT-002, 003, 021, 044, 047, 048, 058, ~~059~~; NAT-001 | `EXPLICIT` — **fix AT-059** |
| BR-003 | Legal-form-specific governance | 5 | Governance & Policy; Company Governance | AT-044, 045, 046, 049, 050, 056, 058, 069 | `EXPLICIT` — add §4.8/§6.2/§6.3 items |
| BR-004 | Owner-led person/business profile | 3 | Identity & Enterprise | AT-001, 002, 050, 056, 057 | `EXPLICIT` |
| BR-005 | Cooperative member profile | 8 | Identity & Enterprise; `DOM-005` | AT-001, 002, 014, 015, 023, 056, 057, 081 | `EXPLICIT` |
| BR-006 | Project geography and land-use authority | 12 | Project/Site; Land & Geography; `DOM-002/003/010` | AT-006, 007, 011, 012, 030, 031, 059, 060, 061, 078, 079; NAT-011 | `EXPLICIT` — **sync DOM-010 & FR-GEO-002 in SDD §21** |
| BR-007 | Cooperative project creation and assignment | 14 | Projects; Participation & Scope; `DOM-005`; `SEC-ACC-002` | AT-001, 005, 008, 013, 025, 026, 028, 029, 034, 035, 057, 061, 062, 079 | `EXPLICIT` — **sync FR-PRJ-009/010** |
| BR-008 | Member-owned and independent projects | 2 | Identity & Enterprise; `DOM-006` | AT-008, 029, 062 | `EXPLICIT` |
| BR-009 | Controlled projections and exchange | 10 | Exchange & Reporting; Tenant Security; `SEC-ACC-001/003` | AT-019, 020, 028, 029, 040, 041, 042, 043, 055, 060, 062, 063, 064, 065 | `EXPLICIT` |
| BR-010 | Activity-location-member attribution | 10 | Activity & Attribution; `DOM-001/004/008` | AT-004, 007, 008, 009, 010, 012, 032, 033, 061, 079; NAT-011 | `EXPLICIT` |
| BR-011 | Shared operational workflows | 20 | Operations; Finance; Buyer/Supplier | AT-009, 012, 013, 033, 051, 052, 053, 072, 073, 076, 077 | `EXPLICIT` |
| BR-012 | Conditional applicant onboarding | 8 | Onboarding; Identity; `SEC-ACC-005`; `NFR-UX-001` | AT-002, 003, 019, 021, 027, 044, 056, 058, ~~059~~, 064; NAT-012 | `EXPLICIT` — **fix AT-059** |
| BR-013 | Lender-readiness evidence | 5 | Onboarding; Evidence; Lender Workflow | AT-014, 017, 036, 047, 064, 074 | `EXPLICIT` |
| BR-014 | Meeting audio and decision extraction | 10 | Governance & Policy; `NFR-I18N-001`; `NFR-UX-001` | AT-038, 067, 068; NAT-012, 013 | `EXPLICIT` — `PB-04` open |
| BR-015 | Data-driven policy management | 2 | Governance & Policy (`Policy.Activate`) | AT-068, 080 | `EXPLICIT` |
| BR-016 | Operational production records | 8 | Production; Activity & Attribution; `DOM-001/008` | AT-004, 008, 009, 010, 012, 032, 033, 077 | `EXPLICIT` |
| BR-017 | Procurement and inventory | 4 | Procurement; Inventory Movement Ledger | AT-051, 077 | `EXPLICIT` |
| BR-018 | Asset and irrigation lifecycle | 2 | Asset Register; Site/Equipment Assessment | AT-052, 073 | `EXPLICIT` |
| BR-019 | Commercial buyer workflow | 5 | Buyer/Off-taker; Supplier; Sales/Payment | AT-072, 073 | `EXPLICIT` |
| BR-020 | Financial recording and reconciliation | 2 | Cashbook Ledger; Sales/Payment | AT-053, 072 | `EXPLICIT` |
| BR-021 | Business planning and projections | 7 | Budgets; Business Plans; Scenarios; Financing Proposals | AT-013, 033, 053, 074, 076 | `EXPLICIT` |
| BR-022 | Development and technical assistance | 9 | TA/Remediation Exchange; `DOM-007`; `SEC-ACC-004`; `FR-CMP-006` | AT-048, 054, 066, 075 | `EXPLICIT` |
| BR-023 | Permissioned institutional evidence | 10 | Exchange; Lender/Sponsor; Tenant Security | AT-013, 020, 028, 040, 041, 042, 043, 055, 060, 063, 064, 065, 074 | `EXPLICIT` |
| BR-024 | Evidence acquisition, assurance & custody | 14 | Evidence & Assurance; `SEC-ACC-006/007`; NFRs | AT-014–020, 024, 036–040, 064, 071, 082, 083; NAT-001, 003, 004, 015 | `EXPLICIT` |
| BR-025 | Versioned contribution scope & offline | 10 | Participation & Scope; Offline/Reliability NFRs | AT-026, 034, 035, 057; NAT-005, 006, 007, 009, 012 | `EXPLICIT` |
| BR-026 | Data export and continuity | 5 | Export/Recovery/Availability/Maint NFRs; `SEC-ACC-007` | AT-020, 039, 070, 071, 082; NAT-008, 010, 015, 016 | `EXPLICIT` — `PB-10` open |
| BR-027 | Multi-stakeholder model & isolation | 19 | Exchange; TA; Tenant Security; `SEC-ACC-001/003/004/008` | AT-019, 024, 028, 029, 041–043, 046, 054–055, 060, 063–066, 075; NAT-001, 002, 011, 012 | `EXPLICIT` |
| BR-028 | Commercial sustainability | 0 | `NO_SOFTWARE_REQUIREMENT_BY_DESIGN` | `NOT_APPLICABLE_BUSINESS_WORKSTREAM` | Intentional non-software |
| BR-029 | Pilot measurement | 3 | Sponsor Indicators; Evidence Export; `NFR-OBS-001` | AT-020, 040, 055, 083; NAT-014 | `EXPLICIT` |
| BR-030 | Enterprise affiliation and guarantees | 4 | Affiliation; Guarantee Support; `DOM-009` | AT-022, 028, 062, 075 | `EXPLICIT` — **resolve WP owner contradiction** |

---

## 5. Open-Item Closure List (Appendix B)

| Namespace | Item(s) | Status in v1.8 | Remaining Gate / Action |
|---|---|---|---|
| **Q-01 – Q-12** | All 12 owner questions (`BRD §18` L658–669) | **RESOLVED** | None for design; legal/provider gates tracked under `PB-*`. |
| **OD-01 – OD-10** | All 10 owner architecture decisions (`BRD §14.1` L549–559; `SDD §17.1` L633–643) | **RESOLVED** | `OD-05` (5 ha rule) closed 13 Dec 2026 and also duplicated inside `BRD §18` L670. Legal validation by form (`OD-01`) and evidence sufficiency (`OD-05`) remain under `PB-01`/`PB-08`. |
| **DEC-V5-009** | Governance audio processing (`BRD §14.1` L558; `PRS §18` L1020) | **RESOLVED** (maps to `ADR-V5-009`) | Provider, hosting/residency, accuracy, cost remain under `PB-04`. |
| **PB-02** | Minimum land size / 5 ha eligibility unit (`BRD §14.3` L579; `PRS §16.2` L972) | **CLOSED** | Move out of active blockers table to resolved decisions log in next revision. |
| **PB-01** | Acceptable tenure / land-use authority evidence types | **OPEN** (blocker for live activation) | Legal sufficiency validation required before live site/project activation. |
| **PB-03** | Data-protection roles, lawful bases, retention, cross-border processing | **OPEN** (blocker for real data) | Legal/privacy approval required before real personal/audio data. |
| **PB-04** | Audio provider, hosting/residency, accuracy, Nyanja/Chewa corpus | **OPEN** (blocker for prod audio) | Provider-neutral adapter allowed for dev/test. |
| **PB-05** | Mucha / Chance for Change executed buyer terms | **OPEN** (blocker for binding contracts) | Indicative/pending states used in dev. |
| **PB-06** | Kawaida supplier/financing identity, rates, tenor, security, warranty | **OPEN** (blocker for commitments) | Configurable/simulated offers used in dev. |
| **PB-07** | Cooperative guarantee instrument, mandate, liability, default/cure | **OPEN** (blocker for live guarantees) | Complete workflow built with simulated instruments (`P2`). |
| **PB-08** | Zambian legal requirements by entity form, BO, tax | **OPEN** (blocker for hard legal checks) | Maintain configurable catalogue marked `unvalidated`. |
| **PB-09** | Commercial sustainability, pricing, payer, licensing | **OPEN** (business-model blocker) | No billing/subscription FR invented (`BR-028`). |
| **PB-10** | Numerical NFR thresholds (AV, PERF, REC, SCALE, etc.) | **OPEN** (release acceptance blocker) | Sign off owner-approved workloads and targets before pilot/prod release. |
| **PB-11** | PACRA, ZRA, banking/mobile-money external APIs | **OPEN** (connector blocker) | Assisted verification and imports used until approved. |
| **DEP-01 – DEP-08** | Implementation dependencies (`BRD §14.2` L565–572) | **OPEN (implementation)** | Tracked across `WP-V5-00`–`WP-V5-08`; all `NOT_STARTED`. |
| **IB-xx / SDD-OD-xx / ADR-SDD-xxx** | *Not present in v1.8 core pack* | **N/A (downstream docs unrevised)** | Reconcile legacy `ADR-SDD` aliases against canonical `ADR-V5-001`–`013` when downstream decision register is updated. |

---

## 6. Repository Claims Needing Code Verification (Appendix C)

The following claims appear in v1.8 as static-inspection facts from `Prototype.zip` and were **not** verified against the workspace codebase in this audit pass:

1. **Archive identity:** `Prototype.zip` SHA-256 equals `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f` (`SDD §2.1` L55).
2. **Migration count & sequence:** Exactly 50 SQL migration files from `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`, with recurring prefixes `0006` and `0022` (`SDD §2.1` L55; `PRS §15` L912).
3. **Migration runner behavior:** Lexical sorting and explicit supersession map for `0022_wp2_3_ta_semantic_identity.sql` in `packages/db/src/migrate.ts` (`SDD §2.1` L55).
4. **Absence of V5 schema:** No `projects`, `sites`, `site_areas`/`activity_areas`, `project_sites`, `project_site_areas`, `project_assignments`, activity-location/member bridge, or shared-allocation tables exist in migrations or `packages/domain` (`SDD §2.1` L57; `PRS §15` L912).
5. **Migration 0048:** `migrations/0048_wp6_3_institutional_read_scope.sql` creates `symphony.institutional_cooperative_read_scopes` with same-`tenant_id` composite FKs, `pfi_analyst` validation trigger, and read-only app role (`SDD §2.2` L61; `PRS §15.1` L916).
6. **Institutional findings route & repository query:** `apps/api/src/routes/workspace-context.ts` exposes `GET /workspace/institutional-findings`, calling `PostgresVerifiedFindingRepository.listForInstitutionalAudience(userId, tenantId, organizationId)` with `REPEATABLE READ READ ONLY`, `app.tenant_id`, and joins across `evidence_items`, `verification_assignments`, `evidence_versions`, `verification_findings`, `verification_finding_attributions` (`SDD §2.2` L63; `PRS §15.1` L916).
7. **Phase 1 workspace layout:** Presence of `apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, feature files, Phase 1 evidence, and `Implementation-Plan-V4` (`PRS §15` L910; `SDD §2.1` L55).
8. **No V5 exchange or audio pipeline:** No V5 cross-tenant exchange service or end-to-end Nyanja/Chewa server-side audio pipeline exists in the repository (`PRS §15.3` L942, L944).
