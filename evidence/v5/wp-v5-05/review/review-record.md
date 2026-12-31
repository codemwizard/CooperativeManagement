# WP-V5-05 — Independent Architecture & QA Review Record (Exact-Candidate)

- **Work package:** WP-V5-05 — Governance and server-side audio (`AT-044`, `AT-045`, `AT-046`, `AT-067`, `AT-068`, `AT-069`, `AT-080`)
- **Branch:** `feature/phase2/wp-v5-05-start-gate-remediation`
- **Base SHA:** `c2143f5e97bd626f8242bb71f4a97313302634f3`
- **Reviewed frozen feature candidate SHA:** `3c49c409985bef4a0f6e22b3f1e2853a50adf979`
- **Candidate tree SHA:** `406a55393346697ee3052f965efbfd3f037275ed` (verified via `git rev-parse 3c49c409985bef4a0f6e22b3f1e2853a50adf979^{tree}`)
- **Evidence-binding commit SHA:** `81be0ecf55440fbc7afa1c1ef19e84de37f31b5a` (verified docs/manifest-only diff over `3c49c409...`: 7 documentation/evidence files, 0 product-code/test changes)
- **Hosted CI Run:** `52878360961` (`PASS`, workflow run head `c67e94001005fb4973aff17b96c4de900331ee9c`)
- **Exit evidence manifest:** [exit-evidence-manifest.json](../manifest/exit-evidence-manifest.json)
- **Pre-implementation start-gate record:** `tools/ci/gate-manifests/v5-wp-05.json` (`EXPECTED_RED_ACCEPTED` on `AT-080`, `report_sha256`: `c0a625d7cf5177887032e7931240762446ee410f57b376ebc666a1ddcfb48dec`)
- **Independent reviewer:** Independent Architecture & QA Reviewer (Antigravity review session; distinct from the implementation author)
- **Review date:** 2026-12-31
- **Reviewer recommendation:** **Recommend Approval — Proceed to Owner Exit Decision (`ACCEPTED`)** for candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` (with `81be0ec...` as the evidence-binding commit; no push to GitHub; production audio provider adapter remains `provider_unselected` until the separate provider-approval gate is resolved).

---

## 1. Candidate-to-CI Head Relationship Verification (`3c49c409...` vs `c67e9400...`)

- **Feature candidate SHA (`3c49c409985bef4a0f6e22b3f1e2853a50adf979`):** Verified present in local git history on `feature/phase2/wp-v5-05-start-gate-remediation`, with tree SHA `406a55393346697ee3052f965efbfd3f037275ed` matching `exit-evidence-manifest.json`.
- **Hosted workflow head SHA (`c67e94001005fb4973aff17b96c4de900331ee9c`):** Not present in the local git object store (`git cat-file -t c67e9400` returns empty); it is the GitHub Actions workflow run head (e.g., synthetic PR merge commit) for run `52878360961`, as recorded in `phase0-ci-evidence.json` and the `CI-Results/wp-v5-05_CI-Pass/` artifact paths.
- **Assessment:** Both identifiers are accurately and transparently distinguished in `exit-evidence-manifest.json`, and all 8 hosted artifacts under `CI-Results/wp-v5-05_CI-Pass/` are locally present and SHA-256 verified.

---

## 2. Independent Architecture, Security & DB Policy Review (`3c49c409...`)

1. **Governance Decisions & Versioned Policy Activation (`AT-080`, `AT-069`, `AT-046`):**
   - `migrations/0101_wp_v5_05_governance_policy_versions.sql` adds append-only `governance_decisions`, `governance_decision_events`, and `governance_policy_versions` with `FORCE ROW LEVEL SECURITY`, `{table}_tenant_admission` + restrictive `{table}_tenant_scope` policies on `app.tenant_id`, and `REVOKE UPDATE, DELETE, TRUNCATE...`.
   - `apps/api/src/governance-repository.ts` enforces `legal_form = 'limited_company'`, active evidence-backed `person_enterprise_authority_versions` (`director`, `company_secretary`, `authorised_representative`), `pg_advisory_xact_lock` on policy activation, and blocks unapproved/candidate decisions from activating policies.
2. **Company Signing Mandates (`AT-045`):**
   - `migrations/0102_wp_v5_05_company_signing_mandates.sql` and `recordSigningMandate` / `authorizeSignature` enforce scope, amount limits, and expiry against the exact mandate version with append-only audit events.
3. **Beneficial Ownership Visibility & Audit (`AT-044`):**
   - `migrations/0103_wp_v5_05_beneficial_ownership_visibility.sql` and `viewBeneficialOwners` deny by default unless an active, purpose-matched visibility grant exists, filter returned fields to `allowed_fields`, and record append-only `allowed`/`denied` access events.
4. **Offline Audio Capture, Server-Side Processing & Exact-Version Human Review (`AT-067`, `AT-068`):**
   - `migrations/0104_wp_v5_05_server_audio_jobs_and_transcript_versions.sql`, `apps/api/src/routes/audio-workflows.ts`, and `apps/api/src/audio-workflow-repository.ts` reject client-supplied transcripts/translations on upload, persist original audio to SeaweedFS via `S3EvidenceObjectStore`, process only server-side jobs, bind human review to the exact `transcript_version_id`, and keep extracted decisions in `candidate` state.
   - `apps/api/src/main.ts` wires `audioWorkflows` with `configurationState: 'provider_unselected'` by default until a production provider adapter passes the separate provider-approval gate.
5. **Tenant RLS, Purge & Inventory Alignment:**
   - All 13 new WP-V5-05 tables are registered in the tenant/purge inventories and verified under `symphony_app` in `tenant-rls-app-role.integration.test.ts`.

---

## 3. Independently Verified Commands & Artifacts (`81be0ec...` / Run `52878360961`)

- **Hosted Artifact Hash Verification (`CI-Results/wp-v5-05_CI-Pass/`):** All **8/8** hosted artifacts present and SHA-256 verified (`wp-start.raw.log`, `evidence-pointer.remote.json`, `cucumber-report.json`, `execution-accounting.json`, `phase0-ci-evidence.json`, `phase1-api.json`, `phase1-typecheck.json`, `phase1-e2e.json`), confirming **7/7 scenarios** (`AT-044`, `AT-045`, `AT-046`, `AT-067`, `AT-068`, `AT-069`, `AT-080`) passed in CI run `52878360961`.
- **Local Process, Evidence & Typecheck Gates (on `81be0ec`):**
  - `npm run verify:v5:reconciliation-bootstrap`: **PASS** (4 source hashes verified)
  - `npm run verify:v5:evidence`: **PASS** (24 permitted files, 134,850 bytes across 5 WPs)
  - `npm run verify:v5:wp05-scope`: **PASS**
  - `npm run verify:v5:inventory`: **PASS** (103 scenarios traced)
  - `npm run verify:v5:runner-wiring`: **PASS**
  - `npm run verify:ci-manifests`: **PASS**
  - `npm run verify:process-docs`: **PASS**
  - `npm run typecheck --workspace @symphony/api`: **PASS**
  - `npm run test:phase-routing`: **PASS** (4 test files, **52/52 tests passed**)
- **Local BDD Rerun Note (on `81be0ec`):**
  - Non-audio scenarios (`AT-044`, `AT-045`, `AT-046`, `AT-069`, `AT-080`): **5/5 passed, 0 failed, 0 skipped**.
  - Audio scenarios (`AT-067`, `AT-068`): Failed locally with `503` because the local `C:` drive currently has `1.62 GiB` free (`99.3%` used), placing local SeaweedFS into its low-disk read-only state (`< 2.88 GiB` threshold in `.local-evidence-store/seaweedfs.stderr.log`). Hosted CI run `52878360961` (`cucumber-report.json` / `execution-accounting.json`) already verified all **7/7** scenarios passing.

---

## 4. Next Actions Required for Closeout

1. **Owner exit decision:** Record the Product Owner exit decision in `evidence/v5/wp-v5-05/candidate/exit-decision.md` accepting frozen candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` (with evidence commit `81be0ecf55440fbc7afa1c1ef19e84de37f31b5a` and this review record).
2. **Update manifest/inventory status:** Update `exit-evidence-manifest.json`, `tools/ci/gate-manifests/v5-wp-05.json`, and `v5-acceptance-inventory.json` to reflect `ACCEPTED` exit status once the owner decision is recorded.
3. **Serial gate:** Keep `WP-V5-06` held until `WP-V5-05` exits and `WP-V5-06` completes its own scope reconciliation, expected-red acceptance, and start gate.
