# 05 — Consolidated Decision Register

**Document ID:** SYMPHONY-DEC-001  
**Version:** 1.3 — Draft  
**Status:** Controlled supporting artefact; owner and specialist approvals outstanding.

## 1. Authority and identifier policy

BRD Q-IDs, BRD IB/PB IDs, PRS IB/PB IDs, SDD-OD IDs and ADR-SDD IDs are source-local identifiers, not globally unique cross-document identifiers. This register assigns canonical `DEC-V5-nnn` IDs and records source aliases. Existing source IDs are retained for auditability. Blockers are not decisions; ADRs record architectural dispositions; questions identify unresolved owner choices.

## 2. Canonical decisions

| Canonical ID | Topic / source aliases | Consolidated disposition | Status | Owner / closure gate |
|---|---|---|---|---|
| DEC-V5-001 | Member enrolment; BRD Q-04; PRS DOM-005; ADR-SDD-001 | Enrolment creates/links person, membership and provisional/default sole-proprietor profile only. No project, site, activity area or assignment is created. | RESOLVED — PRODUCT | Product owner; reflected consistently in BRD/PRS/SDD.
| DEC-V5-002 | Cooperative project creation; BRD BR-007; ADR-SDD-002 | Cooperative project is created separately by authorised cooperative workflow; participants receive explicit project assignments. | RESOLVED — PRODUCT | Product owner; implementation acceptance remains separate.
| DEC-V5-003 | Independent project ownership; BRD Q-02; ADR-SDD-001/002 | Independent enterprise owns and controls its project. Cooperative has no enforcement/control authority. | RESOLVED — PRODUCT | Product owner.
| DEC-V5-004 | Cooperative observation; BRD Q-03/Q-10; PRS SEC-ACC-003; ADR-SDD-004 | Permissioned read-only observational projections in cooperative workspace only; fields/aggregation are configurable by project type, purpose and agreement; underlying evidence remains structured and retrievable for authorised aggregation. Purpose, authority, agreement, lawful basis, scope, consent where applicable and permission are required. No raw source-record browsing or editing. | RESOLVED — PRODUCT DESIGN; LEGAL BASIS OPEN | Product owner resolved design; privacy/legal approval before live personal data.
| DEC-V5-005 | Project/site model; BRD Q-01; DOM-002/003; ADR-SDD-003 | Each project has exactly one location anchor: one site OR one plot/activity area within a site. A site may host multiple projects; activity areas/plots are explicitly demarcated and logically distinct projects remain separately attributable. | RESOLVED — PRODUCT DESIGN | Product owner; detailed site tenure evidence remains DEC-V5-012.
| DEC-V5-006 | Multiple assignments; BRD Q-04; FR-PRJ; ADR-SDD-002 | Member may have zero, one or multiple project assignments; assignment is explicit, scoped and auditable. | RESOLVED — PRODUCT | Product owner; transfer/overlap/termination edge cases need implementation policy.
| DEC-V5-007 | Registered sole proprietor; BRD Q-05 | Registered business is represented as a separate enterprise/account/workspace and agreement, linked to the person through a verified relationship; do not collapse into personal profile. | RESOLVED — PRODUCT | Product owner; identity-matching implementation remains.
| DEC-V5-008 | Company legal form; BRD Q-06 | Reuse workflow mechanics where appropriate, but preserve company-specific legal form, roles, authority and terminology. | RESOLVED — PRODUCT | Product owner.
| DEC-V5-009 | Audio processing; BRD Q-07/Q-08/Q-09; SDD-OD-08 | Capture may occur offline; uploaded audio is processed server-side; original preserved; English is the official working translation for platform meeting decisions; human approval precedes formal record/policy effect. Candidate architecture evaluates Whisper fine-tuned on UNZA Zambezi Voice, RunPod/Modal GPU hosting and Gemini/OpenAI APIs as appropriate; these are not procurement commitments. Nyanja/Chewa required; code-switching remains trial/discovery only. | PARTIALLY RESOLVED | Product/security; provider, accuracy, residency, retention, cost and code-switching gate before production integration.
| DEC-V5-010 | TPIN gate; BRD Q-11; PB-02 | TPIN is a required/expected identifier and must be prominently flagged when missing; its absence does not block ordinary registration and operations. Applicable transaction-specific statutory/institutional gates are applied on the relevant route. | RESOLVED — PRODUCT; LEGAL VALIDATION OPEN | Product/legal; before live lender route.
| DEC-V5-011 | Independent enterprise self-registration; BRD Q-12 | Full V5 capability, outside pilot journeys/KPIs; ordinary server-side identity/authority/consent/permission controls apply. | RESOLVED — PRODUCT | Product owner.
| DEC-V5-012 | Site tenure evidence; SDD-OD-04; BRD PB-01 | Acceptable titled/customary/lease/occupancy evidence and source authority must be validated for relevant contexts. | OPEN — LEGAL/OPERATIONS | Legal and field operations; before live site onboarding.
| DEC-V5-013 | Data protection, retention and processing; BRD PB-03; SDD-OD-05 | Confirm controller/processor roles, lawful basis, data-subject rights, statutory retention exceptions, cross-border processing, audio provider and deletion/retention controls. | OPEN — PRIVACY/LEGAL | Privacy/legal/security; before real personal/audio data.
| DEC-V5-014 | Buyer and supplier commercial terms; BRD PB-07/PB-08; SDD-OD-06 | Obtain executed/versioned Mucha and Chance for Change buyer terms and Kawaida supplier/financing terms; Symphony records external facts and does not become buyer/lender. | OPEN — COMMERCIAL | Commercial/pilot lead; before contracting/live transactions.
| DEC-V5-015 | Numerical NFR thresholds; BRD PB-09; PRS NFRs; SDD-OD-07 | Proposed thresholds in NFR schedule are engineering proposals only. Product, engineering and operations must approve workload, target, measurement window and gate. | OPEN — ACCEPTANCE/RELEASE | Product owner, engineering lead, operations; before production pilot acceptance.
| DEC-V5-016 | Integrations; BRD PB-02/PB-10; SDD-OD-09 | No live PACRA/ZRA/bank/mobile-money API availability is assumed; controlled imports/assisted verification remain valid until access, terms and legal basis are confirmed. | OPEN — INTEGRATION | Integration owner; before connector work.
| DEC-V5-017 | Deployment, residency, keys and DR; SDD-OD-10 | Confirm hosting topology, data residency, key management, backup, restore and disaster recovery. | OPEN — SECURITY/OPERATIONS | Security and operations; before production data.
| DEC-V5-018 | Migration head and duplicate prefixes; SDD-OD-01 | Archive contains 50 SQL files through prefix 0049; prefixes 0006 and 0022 are duplicated. Runner lexically sorts, records `0022_wp2_3_ta_semantic_identity.sql` as superseded without replay, and migration 0034 repairs legacy-applied state. Integration tests cover this path; archived WP6.3 log reports 50 successful migration records. Target-environment ledger and clean replay remain unverified. | PARTIALLY RESOLVED — TARGET CHECK OPEN | Database lead; inspect target applied ledger and run clean-database replay before new schema work. |
| DEC-V5-019 | Identity and affiliation uniqueness; SDD-OD-02 | Product separation/multiple relationships resolved; exact uniqueness keys, duplicate matching and consented linking need implementation contract. | PARTIALLY RESOLVED | Product/domain + engineering; before membership slice.
| DEC-V5-020 | Project assignment edge cases; SDD-OD-03 | Explicit assignment and multiple-project participation resolved; transfer, overlapping periods, non-member eligibility, end/history/access semantics require policy. | PARTIALLY RESOLVED | Product/domain + pilot governance; before project slice.
| DEC-V5-021 | Guarantee instrument; BRD PB-14 / PRS PB-13; WF-10 | Build generic workflow with simulated/configurable inputs. Live use requires validated instrument, guarantor authority, liability/exposure, invocation/default/cure/release and approvals. Does not block other development. | PARTIALLY RESOLVED — LIVE TRANSACTION BLOCKED | Product/legal/cooperative governance/financier; before live guarantee.
| DEC-V5-022 | P2 capability scope | P2 means outside pilot KPIs/journeys, not excluded from V5 product development. Build full capabilities unless an explicit approved decision defers a specific item. | RESOLVED — PRODUCT | Product owner.
| DEC-V5-023 | Shared enterprise model/legal-form branching | Maintain shared enterprise model with legal-form-specific onboarding, governance and authority branches. | RESOLVED — PRODUCT | Product owner.

## 3. Canonical blocker disposition

| Source namespace | Rule | Treatment |
|---|---|---|
| BRD IB-01…IB-08 / PRS IB-01…IB-08 | Source-local aliases; do not assume same number means same semantics without text comparison. | Map to canonical DEC/blocker IDs in matrix; implementation blocker is not a product decision.
| BRD PB-01…PB-14 / PRS PB-01…PB-13 | Source-local aliases; numbering differs, including guarantee PB-14 vs PB-13. | Guarantee maps to DEC-V5-021; legal/privacy to DEC-V5-013; NFR to DEC-V5-015; partner terms to DEC-V5-014.
| BRD Q-01…Q-12 | Owner questions retained in BRD as historical decision record. | Q-01…Q-12 dispositioned by DEC-V5-001…011; residual specialist gates remain.
| SDD-OD-01…10 | Architecture/verification open decisions. | Explicit status and owner mapped to DEC-V5-009, 012–020.
| ADR-SDD-001…006 | Architecture decision records. | Retain as source aliases; align ADR-001/002/003/004/006 to DEC-V5-001…006/014; ADR-005 is implementation strategy, not a business decision.

## 4. Closure rule

A decision closes only when the named authority records the decision and the closure evidence is attached or referenced. Design resolution does not close legal, commercial, engineering or release gates. `CLOSED — VERIFIED` requires both the decision and its specified verification evidence.


## v1.4 revision status
This document is retained from v1.3 as the starting control artifact. The v1.4 owner-clarification overlay and five controlled supporting specifications are included in this pack. Detailed row-level reconciliation and acceptance validation remain review activities; do not treat copied matrices as automatically reconciled.
