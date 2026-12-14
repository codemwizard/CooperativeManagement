# 09 — Source and Version Lineage Register

**Document ID:** SYMPHONY-LIN-001  
**Version:** 2.0 DRAFT  
**Generated/revised:** 14 December 2026  
**Status:** DRAFT_PENDING_REVIEW; provenance is recorded, not owner-certified.  
**Authority:** BRD v2.0 → PRS v2.0 → corrected SDD v2.0 → synchronized traceability matrix.

## 1. Purpose

This register distinguishes the supplied source archive, individual document fingerprints, historical lineage and generated downstream artefacts. An archive hash is not a document hash. Both observed source-archive fingerprints are preserved as snapshot provenance; neither is a canonical checksum for the evolving specification pack. The approved-pack SHA-256 is generated only after all documents have been reviewed, approved and frozen.

## 2. Current source archive

| Item | Value |
|---|---|
| Archive | `Prototype.zip` |
| Supplied archive SHA-256 | `90275941d36d734ba0ba46280a8f01122c9fea1c988e74979d9141d380815330` |
| SDD §2.1 cited archive SHA-256 | `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f` |
| Reconciliation | Different fingerprints identify distinct observed snapshots; equivalence is not assumed. AUD-001 remains OPEN but NON-BLOCKING during draft revision. Select/pin the final source commit/archive and calculate the approved-pack SHA-256 only after formal approvals and freeze. |
| Git commit / branch | Not available; no `.git` metadata found in archive. |

## 3. Six-file working core baseline (revision fingerprints; not an approved-pack checksum)

| File | Working SHA-256 |
|---|---|
| `01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md` | `49d5702c703892c70dbd43fe3f0c5d8dacc21bf6aa98598eff433c6d1c3e6416` |
| `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md` | `7d328008b10ea445a9547c018ebf8c0cbbe30db7e0acc4af4bbe5b7ff6bf6191` |
| `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md` | `89aa47e5c65de03aa67b1f093a3f8af070844cebc22f68425a840cb6c4265ae7` |
| `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv` | `8ef930e292573422e789e7680f0ca1d49cc5663971d39eb71d91794593e52530` |
| `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.md` | `6624fc9f6cfb6026ef5196cb766788449bb13b71a9ce700ad55de761ccce2774` |
| `V2.0_RECONCILIATION_AND_VALIDATION_NOTES.md` | `aae233b8246945b0279bf97951bde98d002c5aaffa293f6eece16a2cee7f305c` |

## 4. Version lineage

| Version / artefact | Treatment |
|---|---|
| v1.4 | Historical source specification baseline; not normative for this pack. |
| v1.5 | Historical semantic-reconciliation input. |
| v1.6 | Historical downstream pack and structure reference only. |
| v1.8 | Intermediate revision retained for lineage. |
| v1.9 | Immediate historical audit-correction lineage; superseded by the current v2.0 draft core. |
| v2.0 core | Current supplied draft BRD/PRS/SDD, synchronized traceability matrix and reconciliation notes. |
| v2.0 downstream | Generated/revised pack in this directory; all artefacts remain draft pending review. |

## 5. Repository snapshot provenance

- Repository snapshot was supplied inside `Prototype.zip` under `Prototype/`.
- Root `package.json` declares `npm@12.2.0` and Node `>=26.7.0 <27`; these are declared requirements, not verified runtime versions.
- No `.git` directory was present; branch and commit are unverified.
- The snapshot contains 50 SQL migrations under `Prototype/migrations/`, including `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`.
- Runtime build, migration replay, unit/integration/browser tests and external integrations were not executed for this document generation.

## 6. Generated output provenance

Generated artefacts are listed in `PACK_MANIFEST_v2.0.json` with relative path, SHA-256, document class, status and source dependencies. The manifest excludes its own hash because a manifest cannot contain its final self-hash without recursive mutation. The canonical approved-pack ZIP SHA-256 is not generated for this draft. It is a post-approval freeze artefact; current per-file fingerprints are working-revision integrity records only.

## 6.1 Approved-pack checksum

| Item | Status |
|---|---|
| Canonical approved-pack SHA-256 | DEFERRED — generate only after complete-pack review, required approvals and repository/document freeze |
| Current draft ZIP hash | Not treated as canonical or approval evidence |
| Working per-file hashes | Revision-integrity fingerprints only; refreshed as files change |

## 7. Provenance

**Source baseline:** supplied Prototype.zip and six-file Symphony V5 v2.0 core working baseline.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Hashes calculated from exact files in the working output directory; historical lineage is carried as source context, not independently re-certified.
