# Implementation/V5 — Repository Baseline

**Document ID:** SYMPHONY-V5-REPO-BASE-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Snapshot identity

- Archive: `/mnt/data/Prototype.zip`
- SHA-256: `ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50`
- Archive top-level folder: `Prototype/`
- Snapshot date evidenced by archive entries: 13 December 2026.
- Inspection method: archive extraction and static file/migration/source inspection; no runtime test is claimed here.

## 2.1 Archive identity reconciliation

The v2.0 SDD §2.1 cites archive SHA-256 `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f`. The exact `Prototype.zip` used for this downstream generation hashes to `ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50`. These archive-level fingerprints do not match. This may be a repackaging/metadata difference, but equivalence is not assumed. The actual archive supplied for this task is the baseline for this pack; the SDD fingerprint must be reconciled or explained before formal approval.

## 2. Observed foundation

The supplied repository contains `apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, migrations, feature files, Phase 1 evidence and `Implementation-Plan-V4`. The migration directory contains 50 SQL migration files; the SDD records the range `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`.

## 3. Phase 1 / V5 boundary

The SDD's static inspection reports Phase 1 foundations for tenant context, authentication/session handling, role/policy enforcement, evidence/governance records, command processing, audit/outbox and test infrastructure. It reports no V5 `projects`, `sites`, `site_areas`/activity-area, `project_sites`, `project_site_areas`, `project_assignments`, activity-location/member bridge or shared-allocation tables in the supplied migrations.

Migration `0048_wp6_3_institutional_read_scope.sql` and `GET /workspace/institutional-findings` are restricted same-tenant institutional read-scope functionality. They are not V5 cross-tenant source-generated projection, recipient-owned package import, indicator aggregation or provider submission workflows.

## 4. Implementation status labels

Use SDD vocabulary: `NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED`, `LIVE_ENABLED`. The specified V5 project/site/activity/exchange target model is `NOT_STARTED` in this snapshot. Do not label it `NOT_ASSESSED` unless implementation has actually begun and the code has not yet been reviewed.

## 5. Archive hygiene observation

The supplied archive contains root-level `.env` and `.env.local` files. Their contents were not opened or copied into this document pack. Treat them as potentially sensitive: verify locally whether they contain live credentials, remove secrets from distributable archives, and rotate any exposed credentials if they are real.

## 6. Baseline refresh rule

Before WP-V5-00 and before each subsequent WP, verify current commit, migration inventory, source tree and relevant existing modules. If the repository changes, update this baseline and assess design impact before proceeding.
