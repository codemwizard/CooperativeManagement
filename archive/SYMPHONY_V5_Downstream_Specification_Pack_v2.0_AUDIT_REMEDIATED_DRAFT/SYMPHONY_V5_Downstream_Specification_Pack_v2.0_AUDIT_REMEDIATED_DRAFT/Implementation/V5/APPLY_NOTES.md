# Implementation/V5 — Apply Notes

**Document ID:** SYMPHONY-V5-APPLY-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Application boundary

Apply the V5 design as a clean extension of the supplied Phase 1 foundation. Do not overwrite Phase 1 history or create a compatibility layer for V5 project/geography tables that do not exist in the supplied snapshot.

## 2. Required preflight

- Confirm repository commit/hash and clean worktree.
- Confirm current migrations and migration-runner ordering; the SDD notes duplicate numeric prefixes and an explicit supersession map.
- Re-read the exact current v2.0 BRD/PRS/SDD and check their approval state.
- Confirm predecessor WP exit evidence.
- Confirm synthetic-only configuration and no production credentials/data.
- Check existing package/module contracts before adding new source files.

## 3. Application rules

- Use tenant_id on every tenant-owned table and composite tenant-scoped keys/FKs.
- Use idempotent commands and append-only domain/audit events for material state changes.
- Enforce invariants at domain/database boundaries, not only in UI.
- Preserve original evidence, boundary history, assignment/scope versions and recipient package history.
- No runtime DDL. Migrations are reviewed, ordered and replay-tested.
- External integration adapters are provider-neutral and simulated until approval.

## 4. Evidence and rollback

Every WP records before/after migration state, command output, build/test result, environment, fixture version, logs and review. Rollback must not delete append-only evidence or conceal a failed migration; use forward corrective migrations where appropriate.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
