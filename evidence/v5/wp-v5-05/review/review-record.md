# WP-V5-05 — Independent Architecture & QA Review Record

- **Work package:** WP-V5-05 — Governance and server-side audio (`AT-044`, `AT-045`, `AT-046`, `AT-067`, `AT-068`, `AT-069`, `AT-080`)
- **Branch:** `feature/phase2/wp-v5-05-start-gate-remediation`
- **Base SHA:** `c2143f5e97bd626f8242bb71f4a97313302634f3`
- **Reviewed candidate state:** Uncommitted working tree on `feature/phase2/wp-v5-05-start-gate-remediation` (to be frozen as a local commit SHA before owner exit)
- **Pre-implementation start-gate record:** `tools/ci/gate-manifests/v5-wp-05.json` (`EXPECTED_RED_ACCEPTED` on `AT-080`, `base_sha`: `c2143f5e97bd626f8242bb71f4a97313302634f3`, `report_sha256`: `c0a625d7cf5177887032e7931240762446ee410f57b376ebc666a1ddcfb48dec`)
- **Independent reviewer:** Independent Architecture & QA Reviewer (Antigravity review session; distinct from the implementation author)
- **Review date:** 2026-12-30
- **Reviewer recommendation:** **Recommend Approval — Proceed to Candidate Freeze & Owner Exit Decision** (subject to committing the reviewed working tree to a frozen local candidate SHA and recording the Product Owner exit decision; no push to GitHub; production audio provider adapter remains `provider_unselected` until the separate provider-approval gate is resolved).

---

## 1. Independent Architecture, Security & DB Policy Review

1. **Governance Decisions & Versioned Policy Activation (`AT-080`, `AT-069`, `AT-046`):**
   - `migrations/0101_wp_v5_05_governance_policy_versions.sql` adds append-only `governance_decisions`, `governance_decision_events`, and `governance_policy_versions` with `FORCE ROW LEVEL SECURITY`, `{table}_tenant_admission` + restrictive `{table}_tenant_scope` policies on `app.tenant_id`, and `REVOKE UPDATE, DELETE, TRUNCATE...`.
   - `apps/api/src/governance-repository.ts` (`PostgresGovernanceRepository`) enforces `legal_form = 'limited_company'` for company governance decisions, verifies active effective-dated `person_enterprise_authority_versions` (`director`, `company_secretary`, `authorised_representative`) backed by admitted, undisputed `evidence_versions`, uses `pg_advisory_xact_lock` on policy activation, and prevents candidate/unapproved decisions from activating policies. Cooperative offices cannot satisfy company authority.

2. **Company Signing Mandates (`AT-045`):**
   - `migrations/0102_wp_v5_05_company_signing_mandates.sql` adds append-only `company_signing_mandate_versions` and `company_signing_mandate_events` with forced tenant RLS, amount/currency/period constraints, and `source_evidence_version_id` linkage.
   - `recordSigningMandate` and `authorizeSignature` enforce scope, amount limits, and expiry against the exact mandate version and record append-only authorization/denial events.

3. **Beneficial Ownership Visibility & Audit (`AT-044`):**
   - `migrations/0103_wp_v5_05_beneficial_ownership_visibility.sql` adds append-only `company_beneficial_owner_versions`, `company_beneficial_owner_visibility_grants`, and `company_beneficial_owner_access_events` with forced tenant RLS.
   - `viewBeneficialOwners` denies by default unless an active, purpose-matched visibility grant exists, filters returned fields to `allowed_fields`, and records an append-only `allowed` or `denied` audit event on every access attempt.

4. **Offline Audio Capture, Server-Side Processing & Exact-Version Human Review (`AT-067`, `AT-068`):**
   - `migrations/0104_wp_v5_05_server_audio_jobs_and_transcript_versions.sql` adds `meeting_audio_records`, `audio_processing_jobs` (with column-scoped `UPDATE (status, started_at, completed_at, failure_code)` for `symphony_app`), `transcript_versions`, `transcript_review_events`, and `governance_candidate_decisions`, all with forced tenant RLS.
   - `apps/api/src/routes/audio-workflows.ts` explicitly rejects any client-supplied `transcript` or `translation` on `POST /audio-jobs`.
   - `apps/api/src/audio-workflow-repository.ts` persists the original audio bytes to `S3EvidenceObjectStore` (SeaweedFS), processes only server-side jobs, versions derived transcripts/translations, requires company-authorized human review bound to the exact `transcript_version_id`, and creates `governance_candidate_decisions` in `candidate` state without activating any policy.
   - **Production provider boundary:** `apps/api/src/main.ts` wires `PostgresAudioWorkflowRepository` with `configurationState: 'provider_unselected'` (unless explicitly configured as approved) and fails processing safely until a production provider adapter passes the separate provider-approval gate (`NAT-013` / residency / retention / pricing). The Cucumber suite uses an explicitly synthetic test adapter (`synthetic_test_adapter`).

5. **Tenant RLS, Purge & Inventory Alignment:**
   - All 13 new WP-V5-05 tables are registered in `evidence/phase1/tenant-table-inventory.json`, `evidence/phase1/tenant-table-policy-matrix.json`, `evidence/phase1/purge-table-policy-matrix.json`, `evidence/phase1/wp-v5-04-r001-tenant-policy-overlay.json`, and verified in `packages/db/src/__tests__/tenant-rls-app-role.integration.test.ts` under the restricted `symphony_app` role.

---

## 2. Independently Verified Commands & Runtime Evidence

Executed on the working tree of `feature/phase2/wp-v5-05-start-gate-remediation` against isolated PostgreSQL (`*_test`) and local SeaweedFS (`127.0.0.1:8333`):

- `node --env-file-if-exists=.env.local tools/run_migration_test_gate.mjs --full-db`: **PASS** — 21 test files passed, 1 skipped; **117 tests passed, 6 skipped** (including `tenant-rls-app-role.integration.test.ts` and `purge-migration-inventory.test.ts`).
- Full WP-V5-05 Cucumber suite (`AT-044`, `AT-045`, `AT-046`, `AT-067`, `AT-068`, `AT-069`, `AT-080`): **PASS** — **7/7 scenarios passed, 0 failed, 0 skipped**.
- `npm run verify:v5:reconciliation-bootstrap`: **PASS** (4 source hashes verified).
- `npm run verify:v5:wp05-scope`: **PASS** (7 primary scenarios, 5 predecessor-owned support scenarios, `AT-044` B02 provenance, `AT-080` expected-red selection).
- `npm run verify:v5:inventory`: **PASS** (103 scenarios accounted for).
- `npm run verify:v5:runner-wiring`: **PASS**.
- `npm run verify:ci-manifests`: **PASS**.
- `npm run verify:process-docs`: **PASS**.
- `npm run typecheck --workspace @symphony/api`: **PASS**.
- `npm run test:phase-routing`: **PASS** — 4 test files, **51/51 tests passed**.

---

## 3. Next Actions Required for Closeout

1. **Freeze candidate:** Commit the reviewed working tree on `feature/phase2/wp-v5-05-start-gate-remediation` to a local candidate SHA (no push to GitHub).
2. **Owner exit decision:** Record the Product Owner exit decision in `evidence/v5/wp-v5-05/candidate/exit-decision.md` and update `tools/ci/gate-manifests/v5-wp-05.json` / `v5-acceptance-inventory.json` to reflect accepted exit status.
3. **Serial gate:** Keep `WP-V5-06` held until `WP-V5-05` exits and `WP-V5-06` completes its own scope reconciliation, expected-red acceptance, and start gate.
