# 09 — Source and Version Lineage Register

**Document ID:** SYMPHONY-LIN-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

This register distinguishes current normative authority from historical source lineage. Historical files are retained for auditability but do not override v2.0.

## 2. Version lineage

| Version | Lineage and treatment |
| --- | --- |
| v1.4 | Original source specification baseline; historical input to later consolidated revisions. |
| v1.5 | Semantic-reconciliation documentation input; only owner-supported decisions carried forward. |
| v1.6 | Consolidated downstream pack baseline and historical structure checklist. |
| v1.8 | Intermediate revision with expanded requirement/acceptance coverage and owner clarifications. |
| v1.9 | Audit-correction revision used as immediate upstream input to v2.0 reconciliation. |
| v2.0 | Current controlled draft baseline: BRD/PRS/SDD, traceability matrix and regenerated downstream artefacts. |

## 3. Current source artefacts

| Artefact | Source path | Role |
|---|---|---|
| BRD v2.0 | `v2.0_BRDs/01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md` | Business authority |
| PRS v2.0 | `v2.0_BRDs/02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md` | Product behaviour authority |
| SDD v2.0 | `v2.0_BRDs/03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md` | Technical design authority |
| Master Traceability Matrix | `v2.0_BRDs/04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv` and `.md` | Requirement-to-design/test/WP mapping |
| Reconciliation notes | `v2.0_BRDs/V2.0_RECONCILIATION_AND_VALIDATION_NOTES.md` | Audit correction and validation boundary |
| Historical downstream pack | `SYMPHONY_V5_Downstream_Specification_Pack_v1.6_DRAFT/` | Structure and historical reference only |
| Repository baseline | supplied `Prototype.zip` | Static implementation-status evidence only |

## 4. Supersession and retention

The v2.0 pack supersedes prior downstream drafts only after formal approval. Until then, it is a controlled draft. Do not delete historical v1.6–v1.9 records or rewrite historical lineage references as if they were v2.0 artefacts.
