# Implementation/V5 — Repository Baseline

**Document ID:** SYMPHONY-V5-REPO-BASE-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Snapshot identity

- Archive: `/mnt/data/Prototype.zip`
- SHA-256: `90275941d36d734ba0ba46280a8f01122c9fea1c988e74979d9141d380815330`
- Archive top-level folder: `Prototype/`
- Snapshot date evidenced by archive entries: 14 December 2026.
- Inspection method: archive extraction and static file/migration/source inspection; no runtime test is claimed here.

## 2.1 Repository metadata and runtime constraints

- No `.git/` directory or commit metadata is present in the supplied archive; branch and commit are therefore unverified.
- Root `package.json` declares `npm@12.2.0` and Node `>=26.7.0 <27`; these are declared requirements, not proof of the runtime version used for this document generation.
- Root scripts include `build`, `test`, `verify:trace`, `verify:arch` and other verification commands. They were not executed as part of this documentation generation.
- The archive includes the application and test source trees; no claim is made that the v2.0 target design is fully implemented.

## 2.2 Archive identity reconciliation

The earlier SDD inspection cited archive fingerprint `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f`; the `Prototype.zip` supplied for this documentation revision hashes to `90275941d36d734ba0ba46280a8f01122c9fea1c988e74979d9141d380815330`. These are distinct observed snapshots; equivalence is not assumed and neither is treated as the canonical checksum of the evolving v2.0 documentation pack. AUD-001 remains OPEN but NON-BLOCKING while documents are revised. After the full pack has been reviewed and all required approvals are recorded, freeze the approved document set and source commit/archive, then generate and record the canonical approved-pack SHA-256 in the final manifest. Until then, the supplied archive fingerprint is provenance only.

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


## 7. Provenance

**Source baseline:** supplied `Prototype.zip` and Symphony V5 v2.0 core specification pack.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Repository facts were inspected from archive entries and package metadata; no runtime build, migration replay or test execution is claimed.
