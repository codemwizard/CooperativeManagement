# 00 — Reconciliation and Change Log

**Document ID:** SYMPHONY-CHG-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose and authority

This log records the derivation and reconciliation of the v2.0 downstream pack. The three core documents and the Master Traceability Matrix are copied unchanged from `v2.0_BRDs/`; they remain the normative inputs. This document does not approve them.

## 2. Version lineage and material changes

| Transition | Reconciliation |
| --- | --- |
| v1.6 → v1.8 | Semantic and owner-direction changes were integrated through intermediate working revisions; historical versions remain lineage only. |
| v1.8 → v1.9 | Audit correction set addressed requirement ownership, acceptance mapping, repository status, route consistency and other specification defects. |
| v1.9 → v2.0 | Corrected FR-PRJ-009/010 scenario trace, restored supply_forecasts in persistence inventory, normalised canonical route families, recalculated QA-card mappings, standardised CSV status/delimiters, moved PB-02 to closed-dependency disposition and OD-05 to resolved-decision subsection. |
| v2.0 downstream generation | Regenerated downstream decision/NFR/coverage registers, architecture supplements, implementation cards and QA features from BRD/PRS/SDD v2.0. No upstream core text is rewritten by this generation. |

## 3. v2.0 correction set retained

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

## 4. Generation boundaries

- `v2.0_BRDs/` is the source of BRD, PRS, SDD, matrix and reconciliation notes.
- `SYMPHONY_V5_Downstream_Specification_Pack_v1.6_DRAFT/` is used only as a structural checklist and historical implementation-card/feature reference.
- Repository facts are taken from the exact `Prototype.zip` archive, with static inspection only.
- No live database, migration replay, browser test, external legal review or provider integration is claimed by this document generation.
- All outputs remain `DRAFT_PENDING_REVIEW`; generation is not approval.

## 5. Repository identity reconciliation

The SDD §2.1 fingerprint differs from the exact archive used for this generation. The actual archive SHA-256 is recorded in the repository baseline; the mismatch is disclosed as an open provenance issue, not silently normalised. The archive contains `.env` and `.env.local`; their contents were not opened or copied into the generated pack.

## 6. Stop conditions

Stop implementation planning if an artefact conflicts with BRD/PRS/SDD v2.0, if a blocker is represented as closed without source authority, if a proposed NFR number is promoted to a pass threshold, if a cross-tenant route grants direct source access, or if a test is marked passed without execution evidence.
