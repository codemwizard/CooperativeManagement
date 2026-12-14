# 16 — Cross-Document Consistency Report

**Document ID:** SYMPHONY-CONS-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Method

Compared the v2.0 BRD, PRS, SDD, Master Traceability Matrix, v2.0 reconciliation notes, and generated downstream artefacts. Checks are static/document-level.

## 2. Confirmed reconciliations

## 2. Disposition of v1.8 audit findings

| Finding | v1.9 audit assessment | v2.0 disposition |
|---|---|---|
| AUD-V18-001 — FR-EXT work-package ownership | Fixed | Retained: FR-EXT-001–004 remain WP-V5-06; FR-EXT-005–010 remain WP-V5-07. |
| AUD-V18-002 — AT-059 onboarding contamination | Fixed | Retained: AT-059 remains tied to project/geography/land eligibility, not onboarding. |
| AUD-V18-003 — PRS §13 / SDD §21 acceptance mappings | Partially fixed | Corrected: AT-005, AT-008, AT-025, AT-026, AT-034, AT-035, AT-028 and AT-029 now explicitly include the relevant FR-PRJ-009/010 IDs. AT-079 already included both. SDD §21 and CSV retain the corresponding acceptance references. |
| AUD-V18-004 — SDD commands/events | Fixed | Retained; no additional change required by this audit. |
| AUD-V18-005 — SDD §4.8 persistence inventory | Partial; new regression | Corrected: `supply_forecasts` restored alongside `buyer_profiles` and `product_specifications`. Other unique inventory entries are preserved. |
| AUD-V18-006 — SDD §11 / §21 route consistency | Partial | Corrected: shorthand or non-canonical route aliases are replaced with route families declared in SDD §11.1/§11.2. |
| AUD-V18-007 — Numeric NFR thresholds | Open by design | Remains OPEN. No numerical availability, performance, scale, offline, RPO/RTO or recovery target is invented or approved. PB-10 remains a release gate pending owner/engineering approval. |
| AUD-V18-008 — QA card mapping | Partially fixed | Corrected: all six `Primary_QA_Card` mismatches are recalculated from the primary owning cards of linked AT/NAT scenarios; `QA_Card_Coverage` is aligned. |
| AUD-V18-009 — stale version metadata | Partial | Corrected in the matrix companion and reconciliation notes; current baseline pointers now identify v2.0. Historical lineage references are retained where they describe prior versions. |
| AUD-V18-010 — missing PRS §8.6 numbering | Not fixed | Corrected: the security/access requirements heading is renumbered from §8.7 to §8.6. No content has been invented or inserted. |
| AUD-V18-011 — closed PB-02 and OD-05 placement | Not fixed | Corrected: PB-02 is moved out of active blocker tables into closed-dependency notes; OD-05 is moved out of the mixed Q-table into a resolved architectural decision subsection. |
| AUD-V18-012 — CSV hygiene | Partial | Corrected: `Acceptance_IDs` is semicolon-delimited throughout; `Approval_Status` is normalised to `DRAFT_PENDING_REVIEW`; UTF-8 BOM is removed. |

## 3. Critical invariants carried consistently

| Topic | Required consistent statement | Downstream treatment |
|---|---|---|
| Authority chain | BRD → PRS → SDD | README, lineage and all document headers |
| Project geography | M:N project/site and project/area | Supplement 11, WP-V5-02, C01/C02/C05 |
| Land eligibility | Creator's one contiguous qualifying core site; default configurable 5 ha | PB-02 closed; DOM-010 owned by WP-V5-00 and implemented through WP-V5-02; ADR-V5-013; AT-059 C01 |
| Exchange | Source-generated output only; no recipient source access | Supplement 13, WP-V5-07, X01 |
| FR-EXT split | 001–004 WP06; 005–010 WP07 | Coverage plan and work-package cards |
| Compliance | FR-CMP-001–007 WP06 | WP06 and coverage plan |
| Governance | Company authority separate from cooperative offices | Supplement 14, WP-V5-01/05 |
| Numeric NFRs | No unapproved numerical thresholds | NFR schedule, PB-10, WP08 |
| Repository status | Phase 1 foundation exists; V5 target model not implemented in supplied snapshot | Baseline and cards |

## 4. Material baseline identity discrepancy

The SDD §2.1 records `Prototype.zip` SHA-256 `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f`; the exact archive supplied and used for this generation hashes to `ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50`. The archive fingerprints differ. Migration count and the inspected Phase 1/V5 boundary are consistent with the SDD description, but that does not prove byte-for-byte equivalence. This is an open provenance reconciliation item: update the SDD baseline fingerprint or document the repackaging explanation before approval.

The archive also contains root-level `.env` and `.env.local` files. Their contents were not inspected or included in the generated pack; verify locally whether they contain live secrets and rotate any exposed credentials if necessary.

## 5. Residual consistency controls

Before approval, reviewers should confirm every downstream statement against the exact source paragraphs and verify no later core-document edit invalidates a generated mapping. Any BRD/PRS/SDD change requires regeneration and revalidation of affected downstream files.

## 6. Disposition

No known contradiction was intentionally introduced by the generation. This is not a substitute for independent architecture/QA review. Any discrepancy discovered in review must be recorded with source locations, severity, owner, corrective action and revalidation evidence.
