# WP-V5-04 Controlled Re-Entry R001 — Independent Architecture & QA Review Record

- **Work package:** WP-V5-04 — Evidence and assurance (Controlled Re-Entry `R001`: `AT-086`, `AT-087`)
- **Branch:** `feature/phase2/wp-v5-04-r001-remediation`
- **Worktree:** `artifacts/wp-v5-04-r001-remediation`
- **Base SHA:** `1b26df4bea0b4aa7a6b40faa28bee95412054371`
- **Reviewed candidate state:** Uncommitted working tree on `feature/phase2/wp-v5-04-r001-remediation` (to be frozen as a local commit SHA before final owner exit)
- **Prior WP-V5-04 exit preserved:** Candidate `41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae` (`ACCEPTED_WITH_APPROVED_EXCEPTIONS`, `AT-016` deferred to `WP-V5-07` under `CF-EG-09`, `evidence/v5/wp-v5-04/candidate/exit-decision.md`)
- **Manifest status at review:** `IMPLEMENTING` (`tools/ci/re-entry-manifests/wp-v5-04-r001.json`)
- **Independent reviewer:** Independent Architecture & QA Reviewer (Antigravity review session; distinct from the implementation author)
- **Review date:** 2026-12-30
- **Reviewer recommendation:** **Recommend Approval — Proceed to Candidate Freeze & Owner Exit Decision** (subject to committing the reviewed working tree to a frozen local candidate SHA and recording the Product Owner exit decision; no push to GitHub).

---

## 1. Independent Architecture, Security & DB Policy Review

1. **AT-086 (Resumable Evidence Acquisition & Immutable Finalization):**
   - `migrations/0096_wp_v5_04_evidence_acquisition_sessions.sql` and `0097_wp_v5_04_evidence_acquisition_finalization.sql` add tenant-scoped `evidence_acquisition_sessions`, `evidence_acquisition_chunks`, `evidence_acquisition_finalizations`, and `evidence_acquisition_events` with `FORCE ROW LEVEL SECURITY`, restrictive `app.tenant_id` policies, `SELECT, INSERT` only for `symphony_app`, and an insert trigger guarding same-tenant `evidence_items`.
   - `apps/api/src/evidence-object-store.ts` (`S3EvidenceObjectStore`) implements real AWS SigV4 HTTP object operations against SeaweedFS and is wired into `apps/api/src/main.ts` with `PostgresEvidenceProvenanceRepository`.
   - `apps/api/src/evidence-provenance-repository.ts` (`openAcquisitionSession`, `appendAcquisitionChunk`, `finalizeAcquisition`) enforces idempotency keys, rejects conflicting chunk payloads (`409`), verifies contiguous chunk assembly and SHA-256 digest on finalization, quarantines digest mismatches (`422` + durable `quarantined` event without creating partial `evidence_versions`), writes verified bytes to SeaweedFS, and records immutable `evidence_versions`, `evidence_object_registry`, `evidence_integrity_checks`, and `evidence_custody_events`.

2. **AT-087 (Exact Version, Action & Purpose Authority Evaluation):**
   - `migrations/0098_wp_v5_04_evidence_authority_decision_audit.sql` and `0099_wp_v5_04_authority_audit_role.sql` add append-only `evidence_authority_evaluation_events` with forced tenant RLS, `REVOKE UPDATE, DELETE, TRUNCATE...`, an append-only mutation-rejection trigger, and constrained `assurance_role` (`institution_independent` | `vvb_external`).
   - `evaluateEvidenceAuthority` runs under `REPEATABLE READ` isolation, requires an active, unrevoked, non-conflicting, independence-declared mandate matching `tenant_id`, `evidence_item_id`, `evidence_version_id`, `action`, and `purpose`, and persists an append-only audit event for every allow/deny decision.

3. **Tenant RLS, Purge & Inventory Alignment Fix:**
   - `migrations/0100_wp_v5_04_r001_tenant_policy_inventory_alignment.sql` normalizes the five R001 admission policies to `{table}_tenant_admission` for `symphony_app` and the migration owner under forced RLS.
   - `evidence/phase1/wp-v5-04-r001-tenant-policy-overlay.json` extends exact PostgreSQL policy verification to the 5 new R001 tables without altering the frozen WP1.5 manifest.
   - `evidence/phase1/tenant-table-inventory.json`, `evidence/phase1/tenant-table-policy-matrix.json`, `evidence/phase1/purge-table-policy-matrix.json`, and `packages/db/src/__tests__/tenant-rls-app-role.integration.test.ts` are updated and verified against the isolated `*_test` database.

4. **Prior closeout & boundary preservation:**
   - Prior WP-V5-04 closeout (`41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae`) and `AT-016` (`CF-EG-09` -> `WP-V5-07`) remain preserved.
   - `WP-V5-05` remains on hold pending WP-V5-04 R001 candidate freeze and owner exit disposition.

---

## 2. Independently Verified Commands & Runtime Evidence

Executed in `artifacts/wp-v5-04-r001-remediation` against isolated PostgreSQL (`*_test`) and local SeaweedFS (`127.0.0.1:8333`):

- `node --env-file-if-exists=../../.env.local tools/run_migration_test_gate.mjs --full-db`: **PASS** — 21 test files passed, 1 skipped; **117 tests passed, 6 skipped** (including `tenant-rls-app-role.integration.test.ts` and `purge-migration-inventory.test.ts`).
- Full executable WP-V5-04 Cucumber suite (`AT-017`, `AT-018`, `AT-020`, `AT-024`, `AT-036`–`AT-040`, `AT-086`, `AT-087`): **PASS** — **11/11 scenarios passed, 0 failed, 0 skipped**.
- `npm run verify:v5:reconciliation-bootstrap`: **PASS** (4 source hashes verified).
- `npm run verify:v5:wp04-scope`: **PASS** (10 primary and 6 supporting scenarios reconcile; 9 original primary implemented + 1 deferred `AT-016`).
- `npm run verify:v5:inventory`: **PASS** (103 scenarios traced).
- `npm run verify:v5:runner-wiring`: **PASS**.
- `npm run verify:ci-manifests`: **PASS**.
- `npm run verify:process-docs`: **PASS**.
- `npm run typecheck --workspace @symphony/api`: **PASS**.
- `npm run test:phase-routing`: **PASS** — 4 test files, **51/51 tests passed**.
- `node tools/ci/verify_v5_reentry_manifest.mjs tools/ci/re-entry-manifests/wp-v5-04-r001.json`: **PASS**.

---

## 3. Next Actions Required for Closeout

1. **Freeze candidate:** Commit the reviewed working tree in `artifacts/wp-v5-04-r001-remediation` to a local commit SHA on `feature/phase2/wp-v5-04-r001-remediation` (no push to GitHub).
2. **Owner exit decision:** Record the Product Owner exit disposition in `evidence/v5/wp-v5-04/re-entry/r001/exit-decision.md` and update `tools/ci/re-entry-manifests/wp-v5-04-r001.json` (`status` -> `ACCEPTED`, `frozen_candidate_sha`, `review_record_path`, `exit_decision_path`).
3. **Serial gate:** Keep `WP-V5-05` held until WP-V5-04 R001 exits and `WP-V5-05` passes its own start gate.
