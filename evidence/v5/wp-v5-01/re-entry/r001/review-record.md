# WP-V5-01 Controlled Re-Entry R001 — Independent Architecture & QA Review Record

- **Work package:** WP-V5-01 — Person, membership and legal-form identity (Controlled Re-Entry `R001`: `AT-084`, `AT-085`)
- **Branch:** `feature/phase2/wp-v5-01-controlled-reentry`
- **Base SHA:** `e7b5bf420877985683ff3a04587420a220b07034`
- **Reviewed candidate SHA:** `eafd797d4d54c1a816d0496d7d2bd00e4b28020a`
- **Prior WP-V5-01 exit preserved:** Candidate `cb8187c5fac267f69f7aa2fce35408f8ab3682dc` (`ACCEPTED`, `evidence/v5/wp-v5-01/candidate/exit-decision.md`)
- **Manifest status at review:** `IMPLEMENTING` (`tools/ci/re-entry-manifests/wp-v5-01-r001.json`)
- **Independent reviewers:** Independent Architecture & QA Reviewer (Antigravity review session; distinct from the `codemwizard` implementation author of `eafd797d4d54c1a816d0496d7d2bd00e4b28020a`)
- **Review date:** 2026-12-29
- **Reviewer recommendation:** **Recommend Option 1 — Approve R001 Process Exception & Proceed to Candidate Freeze / Exit** (subject to explicit Product Owner disposition; `verify:v5:reentry-start` remains **NOT PASSED** / skipped).

---

## 1. Process Deviation Assessment (Skipped `verify:v5:reentry-start` Gate)

- **Observed deviation:** The implementation author ran the test-only expected-red (`AT-084`: HTTP `404` vs `201`) and Cucumber dry-run, then began product implementation without executing `npm run verify:v5:reentry-start -- tools/ci/re-entry-manifests/wp-v5-01-r001.json` while the manifest was in `EXPECTED_RED_ACCEPTED`.
- **Independent check of start gate:** Running `npm run verify:v5:reentry-start -- tools/ci/re-entry-manifests/wp-v5-01-r001.json` on `eafd797d4d54c1a816d0496d7d2bd00e4b28020a` fails with:
  `AssertionError [ERR_ASSERTION]: Controlled re-entry start gate requires accepted test-only expected-red evidence. (+ 'IMPLEMENTING' / - 'EXPECTED_RED_ACCEPTED')`
- **Classification & option recommendation:** **Falls under Option 1 (Accept as an approved R001 process exception)**, because:
  1. The underlying pre-implementation expected-red evidence is genuine, retained in the R001 namespace, and hash-verified (`cucumber-report.json` SHA-256 `976355a48371e4abfa8e5137a89761fb91c96b84fd951f4836a511e372285fff`; `evidence-pointer.json` SHA-256 `17a9ffc4812746500d0fecd10c9e2655d6cb80bd610ecb36bccdd5ad7a5957da`), with `AT-084` failing solely on the declared behavior assertion (`expected HTTP 201, received 404`).
  2. All four `regression_commands` declared in `wp-v5-01-r001.json` (`verify:v5:inventory`, `verify:v5:wp01-scope`, `verify:v5:runner-wiring`, `test:phase-routing`) were independently executed on `eafd797d4d54c1a816d0496d7d2bd00e4b28020a` and passed.
  3. The skipped `verify:v5:reentry-start` gate is **not** marked passed retroactively; it must be recorded as **SKIPPED (Owner-Approved Process Exception)** if the Product Owner approves Option 1.

---

## 2. Independent Architecture & Security Review (`eafd797d4d54c1a816d0496d7d2bd00e4b28020a`)

1. **AT-084 (Account-to-Profile Binding & Revocation):**
   - `migrations/0093_wp_v5_01_effective_person_enterprise_authority.sql` adds `symphony.identity_member_account_bindings` as an append-only projection over an already-verified `user_person_links` row, enforcing `identity_member_account_one_active_binding` (`UNIQUE (tenant_id, user_id) WHERE binding_state='active'`), forced tenant RLS, and `SELECT, INSERT` only for `symphony_app`.
   - `migrations/0094_wp_v5_01_account_binding_revocation.sql` (with `0095` restricting `EXECUTE` to `symphony_app`) provides `symphony.revoke_own_user_person_link(UUID)` as `SECURITY DEFINER` scoped to `app.tenant_id` and `app.actor_user_id`, retaining history (`unlinked_at`).
   - Provisioning/binding does not create a duplicate person, membership, enterprise, or tenant.
2. **AT-085 (Effective-Dated, Evidence-Bound Authority):**
   - `migrations/0093` adds `symphony.person_enterprise_authority_versions` (append-only, forced RLS, composite tenant FKs, `effective_until > effective_from`, and trigger `assert_person_enterprise_authority_evidence_tenant` verifying `evidence_version_id` belongs to the relationship tenant in canonical `symphony.evidence_versions`).
   - `packages/domain/src/identity/person-enterprise-authority.ts` (`evaluatePersonEnterpriseAuthority`) evaluates purely by `authority` and `evaluatedAt` and fails closed on `no_effective_authority`, `unsupported_evidence`, `disputed_evidence`, and `conflicting_authority` (never selecting an arbitrary row).
3. **Prior closeout & boundary preservation:**
   - Prior WP-V5-01 closeout (`cb8187c5fac267f69f7aa2fce35408f8ab3682dc` / `evidence/v5/wp-v5-01/candidate/exit-decision.md`) and original 21-scenario scope remain untouched.
   - `WP-V5-04` (`AT-086`/`AT-087`, `CF-EG-01`–`CF-EG-06`) and `WP-V5-05` remain unstarted/on hold.

---

## 3. Independently Verified Commands & Artifacts

Executed on `eafd797d4d54c1a816d0496d7d2bd00e4b28020a`:
- `npm run verify:v5:reconciliation-bootstrap`: **PASS** (4 source hashes verified)
- `npm run verify:v5:inventory`: **PASS** (101 scenarios traced)
- `npm run verify:v5:wp01-scope`: **PASS** (21 primary scenarios, `B01`/`B02`/`B03` ownership)
- `npm run verify:v5:runner-wiring`: **PASS**
- `npm run test:phase-routing`: **PASS** (4 test files, 51 tests passed)
- `npm run verify:process-docs`: **PASS**
- `npm run typecheck --workspace @symphony/api`: **PASS**
- `npm run typecheck --workspace @symphony/domain`: **PASS**
- `packages/domain` (`src/identity/__tests__/person-enterprise-authority.test.ts`): **PASS** (2/2 tests)
- `apps/api` (`src/__tests__/identity-workflows.postgres.integration.test.ts`): **PASS** (1/1 test)
- `packages/db` (`src/__tests__/tenant-rls-app-role.integration.test.ts`): **PASS** (5/5 tests)
- Cucumber acceptance (`@AT-084 or @AT-085`): **PASS** (2 scenarios passed, 12 steps passed)
- Expected-red artifacts verified:
  - `artifacts/v5/wp-v5-01/re-entry/r001/cucumber-report.json`: SHA-256 `976355a48371e4abfa8e5137a89761fb91c96b84fd951f4836a511e372285fff` (matches manifest)
  - `artifacts/v5/wp-v5-01/re-entry/r001/evidence-pointer.json`: SHA-256 `17a9ffc4812746500d0fecd10c9e2655d6cb80bd610ecb36bccdd5ad7a5957da` (matches manifest)
  - Note: local `artifacts/v5/wp-v5-01/re-entry/r001/expected-red/cucumber-report.json` has SHA-256 `2fb95b4ead34d1db94619fad7a8f3989d3bca1eb671340e91117d552368af748` from a separate local run; the manifest-pinned expected-red report is `artifacts/v5/wp-v5-01/re-entry/r001/cucumber-report.json`.

---

## 4. Owner Actions Pending at Review Time — Resolved

The following items were pending when this independent review was written. The Product Owner subsequently approved Option 1 and accepted the frozen R001 candidate in [the owner exit decision](./exit-decision.md); the manifest now records `ACCEPTED` and `APPROVED_OPTION_1_PROCESS_EXCEPTION`. The start gate remains skipped/not passed.

1. **Process deviation:** Option 1 was approved as an R001 process exception; the gate was not retroactively passed.
2. **R001 exit:** Candidate `eafd797d4d54c1a816d0496d7d2bd00e4b28020a` was accepted, preserving prior WP-V5-01 closeout `cb8187c5fac267f69f7aa2fce35408f8ab3682dc`.
3. **Next step:** Proceed to WP-V5-04 remediation (`AT-086`/`AT-087` and `CF-EG-01`–`CF-EG-06`). Keep WP-V5-05 on hold until WP-V5-04 exits and WP-V5-05 passes its own start gate.
