# Prototype Remediation Task Checklist

**Companion to:** `Prototype-16-Remediation-Implementation-Plan.md`
**Rule:** Work strictly from top to bottom. Only one task may be `IN PROGRESS`; do not parallelize tasks or run their test gates concurrently. Existing implementation, tests, docs and evidence are untrusted carry-forward material until audited. For each behavior, write/update the acceptance test first, run and retain the failing red result, implement the smallest correction, and rerun that same test green before regression checks. Do not check an item merely because code exists or an old test passed. Check it only after the required implementation/test/evidence condition is met on the recorded candidate SHA.

## Current execution order and status — 2026-12-07

This status supersedes the November 26 snapshot below. WP3.1–WP3.5 are implementation-accepted with canonical task evidence. WP3.5's implementation was already committed at `97773d99a31dd58247a2d6b5a2ee7dda79458be4`; it is now formally gate-passed on exact candidate `c15cb59eaa14e5cac3450496a8156885df36f8ec` after fresh startup integration (9/9) and BDD-PRV-010 (1 scenario/5 steps) reruns. Do not reimplement WP3.5. Its canonical record is `evidence/phase1/wp3.5/task-evidence.json`.

The immediately preceding checklist snapshot selected WP4.1 after WP3.5. That work has since completed: WP4.1, WP4.2 and WP4.3 have their respective canonical gate-passed evidence records.

**Current status (2026-12-07):** WP4.1–WP4.3 remain gate-passed on their retained candidates. REM-WP6.2 is accepted on candidate `0ad3cac33c030bb180c8ca1848bc8ab13140517d`. REM-WP6.3 is accepted on exact implementation candidate `e031fe40570b7b9e6bebe66f99d77fdcb6815261`; its evidence is at `evidence/phase1/wp6.3/task-evidence.json` with 16 live scenarios/92 steps and zero axe violations across the mapped product surfaces. REM-WP7.1's mandatory command-contract job passed in GitHub Actions run `47715660390` on CI-reported SHA `59869e7edb7638488bed739b09e9e7c8a8d13397`; see `evidence/phase1/wp7.1/ci-run-47715660390.md`. The local branch HEAD is `0324f8e343a1374792a29ebfb441cc4368daf27f`; the CI SHA is not present in the local object database, so exact local ancestry has not been asserted. Phase 1 remains open through candidate refresh for older predecessor evidence, integrated WP7.2 and independent WP8 review; WP1.7 still requires candidate-bound evidence refresh before WP7.2.

---

## Historical execution order and status — 2026-11-26

At that date, this update controlled the older numbered sections. REM-WP3.2 was accepted on clean exact candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`; implementation was commit `ab67eab38c202669763ec780eae30bac123e2807`, with separate test and evidence commits. REM-WP3.1's runner/profile correction and candidate-current revalidation passed on clean candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`; canonical evidence is updated in `evidence/phase1/wp3.1/task-evidence.json`. REM-WP3.4 is accepted for the bounded test/dev contract on clean exact candidate `e8795a07d1b75c46925d6af48167212341e235ea`; canonical evidence and raw logs are under `evidence/phase1/wp3.4/`. Production key custody, OpenBao backup recovery, controller-specific legal classification and production retention schedules are outside this task's bounded acceptance. The aggregate Phase 1 BDD and repository-wide predecessor checks remain open for separate issues documented in the WP3.4 evidence. D-24 remains limited to the authenticated member add/edit API with pending-only membership persistence; BDD-PRV-006 “verify” is a tenant-scoped integration read-after-write assertion, not a member verify endpoint or lifecycle transition. At that date WP3.5 was active; it is now gate-passed on the exact candidate listed above.

REM-WP3.3 is accepted on implementation candidate `60c5aa319eb51306f08750a45d51c3e883fbccdd`; canonical task evidence and command logs are recorded under `evidence/phase1/wp3.3/` and `evidence/phase1/remediation/wp3.3/2026-11-26/`. REM-WP3.2 was re-audited from starting candidate `b85ea7145dd8c42b5cd9d9473aa33b6a86a8723b`; its missing live execution of BDD-PRV-001/002 was added, tested red/green against the runner profile, and all four mapped privacy BDDs passed on clean candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`. WP3.1 runner/profile defects were corrected test-first; its API suite, typecheck, architecture, traceability, Phase 1 contracts and runner tests passed, and five mapped BDD scenarios passed on clean candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`. Exact outputs and limitations are in the task-evidence records. WP3.4 was accepted; at that date WP3.5 was the next task.

WP1.7 implementation and mapped BDD-AUD-004 checks passed on candidate `35dcd309e72e2a6c410745c6b77e33dfca6c676d`. Its evidence JSON says `gate_verified: passed` but also retains a limitation saying the gate remains pending. The exact-candidate verifier fails against current HEAD `2c32c298b354a80d8c8ce5e73e6bd1853af0008c` because the WP1.7 evidence and BDD summary are pinned to `35dcd3…`. Historical implementation acceptance is recorded; current-candidate acceptance is not established. Rebind/rerun the verifier and required evidence on an eligible clean candidate before WP7.2.

---
## Carry-forward state and trust reset

**Historical trust-reset instruction:** the worktree at the start of this remediation contained partial changes from an earlier attempt that did not follow continuous TDD. This is not a description of the current clean candidate. Historical test logs and evidence remain historical; do not edit their SHA or reuse them as acceptance for a different candidate.

| Work package | Starting classification | Required treatment |
| --- | --- | --- |
| REM-WP3.1 | ACCEPTED — clean revalidation candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`; implementation candidate `529fa9a2dfe5bed9feaabdf24e37388834cb24d4` | Runner defects were corrected under red/green; clean BDD, API suite and static gates passed. |
| REM-WP3.2 | ACCEPTED — exact candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e` | All four mapped privacy scenarios execute through live authenticated API/PostgreSQL/OpenBao test composition; full relevant suites and static/contract gates pass. |
| REM-WP3.3 | Accepted on exact implementation candidate `60c5aa319eb51306f08750a45d51c3e883fbccdd` | Focused consent unit/API/PostgreSQL tests, full API/DB suites, typecheck, architecture, traceability and Phase 1 contract gates passed; evidence and raw logs retained. |
| REM-WP3.4 | ACCEPTED — test/dev scope; clean candidate `e8795a07d1b75c46925d6af48167212341e235ea` | WP3.4-specific unit, isolated DB, BDD-PRV-007, typecheck, architecture, traceability, Phase 1 contracts and graph predecessors passed. Production key custody and key-service backup recovery are outside scope. |
| REM-WP3.5 | ACCEPTED — exact candidate `c15cb59eaa14e5cac3450496a8156885df36f8ec` | Implementation commit `97773d9`; fresh startup/BDD acceptance and canonical record are under `evidence/phase1/wp3.5/`. |
| REM-WP4.1 | Existing partial work — untrusted | Re-audit preflight helper with red tests; live dedicated-role/target proof is still required. |
| REM-WP4.2 / REM-WP4.3 | NOT STARTED | Wait for accepted WP4.1, then implement transaction and CLI/BDD paths. |
| REM-WP6.2 | ACCEPTED — exact candidate `0ad3cac33c030bb180c8ca1848bc8ab13140517d` | Persisted-session authorization, target marker, tenant-only control-fixture mutation, negative API/DB checks, browser BDD, axe panel scan and production-bundle exclusion pass; evidence is at `evidence/phase1/wp6.2/task-evidence.json`. |
| REM-WP6.3 | Existing partial work — untrusted | Re-audit chip and UI changes; route, provenance, blocked-action, BDD and accessibility acceptance remain. |
| REM-WP7.1 | ACCEPTED — hosted command-contract CI passed on CI candidate `59869e7edb7638488bed739b09e9e7c8a8d13397` | Canonical evidence: `evidence/phase1/wp7.1/task-evidence.json`; CI run `47715660390` and artifact/checksum reconciliation: `evidence/phase1/wp7.1/ci-run-47715660390.md`. Local ancestry to this CI-reported SHA remains unverified in this checkout. |

Only the next task actually being executed may be marked `IN PROGRESS`. The table above records carry-forward classification, not simultaneous active work. Do not start a task until the previous task is accepted.

The prior WP1.6, WP1.7 and WP2.5 pass records are for candidate `35dcd309e72e2a6c410745c6b77e33dfca6c676d`. WP1.7 is closed for that candidate; the older pending caveat is stale. None of these records closes the current candidate. Preserve them as historical evidence and revalidate changed dependencies on the final clean candidate.

**Current serial order (D-24; 2026-11-25 update):** WP2.2 remains the accepted read-only trusted membership resolver; it did not own member lifecycle writes. D-24 assigns the bounded member add/edit API to WP3.1. The frozen scenario's “verify” is an integration read-after-write membership assertion only. WP3.6 and WP3.3 were locally revalidated; WP3.2 passed candidate-bound privacy gates on SHA `ca0630be7c4f124ee805191a44acead94dea2fdd`. The WP5.3 isolated-migration test fixture was repaired to provide temporary `SET` membership only around migration; full API and DB suites pass. REM-WP3.1 passed its exact candidate gate on SHA `529fa9a2dfe5bed9feaabdf24e37388834cb24d`; candidate-bound evidence is in `evidence/phase1/wp3.1/task-evidence.json`. No member-list/read/verify endpoint or extra fields were added.

## Run control

**WP3.2 accepted candidate (2026-11-26):** `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`; the final mapped BDD run started from this clean SHA. Follow-up task-record commits may advance HEAD without changing the accepted implementation candidate. Earlier `d9794cb…` and `2c32c29…` references below are historical baseline records.

- [x] Confirmed current source is the Prototype repository; this is the active working tree, not a newly extracted archive.
- [x] Recorded candidate branch and HEAD: `codex/prototype14-remediation-resync` / `d9794cb6302a48857799c8e6ee312bfea0b9e285` (working tree dirty; not an acceptance candidate).
- [x] Confirmed known working-tree state: dirty; captured `git status --short` at task start. Full diff inventory remains outstanding.
- [x] Confirmed Node 26.7.0 and npm 12.2.0.
- [x] `npm ci` succeeded earlier in this session; `npm ls --workspaces --depth=0` confirms current declared workspace dependencies resolve.
- [x] Ran `npm run verify:toolchain`: passed.
- [x] Ran baseline/current-state `npm run typecheck:v4`: passed; reran after Task 1 source edits and it passed.
- [x] Ran baseline/current-state `npm run verify:arch` and `npm run verify:trace`; reran both after Task 1 edits and both passed.
- [x] Verified Task 1 predecessors REM-WP0.7 and REM-WP0.9 are marked passed in the task ledger at `f1fa5f9413747c0ac3cbd73413179101d33f653e`, an ancestor of current HEAD; inspected their limited contract/mapping scope.
- [ ] Captured the full dirty starting diff and untracked-file inventory; no existing partial change was silently discarded or marked accepted.
- [x] Confirmed only Task 1 is active; commands were run serially.
- [ ] Confirmed the disposable PostgreSQL fixture can grant/assume `symphony_outbox_writer`; the API integration run currently fails with `permission denied to set role`.
- [x] Inspected command environment behavior. The root BDD script explicitly loads `.env.local`/`.env`; API Vitest does not, so its full suite was run through Node with both files explicitly loaded.
- [x] Recorded WP1.6/WP1.7/WP2.5 prior pass scope: candidate `35dcd309e72e2a6c410745c6b77e33dfca6c676d`, an ancestor of HEAD. WP1.7 exact verifier requires an explicit candidate SHA; the current dirty worktree is not certified.

## Task 1 — REM-WP3.1 Audience disclosure and serialization

- [x] Read the WP0.7 privacy map, WP0.9 BDD owner map, and frozen BDD-PRV-006/009 scenarios; exact product-path mismatch recorded below.
- [x] Re-read the accepted WP2.2 requirements and evidence: membership is a tenant-scoped persisted fact exposed through a read-only resolver; member lifecycle writes were explicitly excluded from WP2.2 and are assigned to the later D-24 WP3.1 API path.
- [x] Defined BDD-PRV-006 “verify” from that WP2.2 boundary as an integration read-after-write assertion, with no member verification endpoint, identity/IFV claim, activation, or lifecycle event.
- [x] Recorded the current audience-to-field behavior and its limits in the execution record.
- [x] Searched real event/log/API serialization call sites; found no production caller of the masking/scrubbing helpers and no member lifecycle command in the API.
- [x] Distinguished field projection from record omission; no approved collection caller exists to establish row-omission behavior.
- [x] Confirmed no member-list API is being invented.
- [x] Wrote tests before the related production edits and ran red cases. Red outcomes are recorded in the execution note; full raw red stdout was not saved separately at the time.
- [x] Member mutation routes use a fixed response allowlist and the persisted event path emits only pseudonymous person IDs; the separate institutional workspace-context API has exact allowlist/canary tests. No audience-specific member collection caller exists in D-24's approved path.
- [x] Confirmed record filtering is not applicable: no approved member-collection/read endpoint exists, and D-24 does not authorize inventing one.
- [x] Unknown runtime role fails closed; red/green test covers the prior full-record leak.
- [x] Added exact institutional API response-shape and nested canary tests; authenticated member API responses are checked for NRC/name canaries.
- [x] Added event/log canary assertions to the real authenticated member API/PostgreSQL BDD path (BDD-PRV-006); events contain only the pseudonymous `personId`.
- [x] BDD-PRV-009 now exercises synthetic/real-looking NRC validation through the authenticated member API route in test mode, not only the in-memory domain guard.
- [x] `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts`: 9 passed after red/green cycles.
- [x] Full API package tests and typecheck passed: 35 passed, 1 skipped; WP5.3 migration setup now grants and revokes writer `SET` membership around its isolated migration.
- [x] `npm run typecheck:v4` passed after Task 1 edits.
- [x] `npm run verify:arch` and `npm run verify:trace` passed after Task 1 edits.
- [x] BDD-PRV-006 and BDD-PRV-009 run on the live authenticated API/PostgreSQL/OpenBao path: 5 scenarios, 31 steps, all passed.
- [x] BDD-PRV-009 tag selection ran as part of 5 scenarios/26 steps and passed through the domain `DataModeGuard`; API member persistence is not proved.
- [x] Recorded command outcomes, candidate context and blocker in `evidence/phase1/remediation/wp3.1/2026-11-23-execution-record.md`; current tree remains dirty and evidence is not candidate acceptance.
- [x] Created candidate-bound WP3.1 task evidence at `evidence/phase1/wp3.1/task-evidence.json`, tied to clean-start candidate SHA `529fa9a2dfe5bed9feaabdf24e37388834cb24d4`.
- [x] WP3.1 accepted on candidate SHA `529fa9a2dfe5bed9feaabdf24e37388834cb24d4`. **D-24 authorizes only the minimum add/edit API path; prerequisites REM-WP2.2, REM-WP3.2 and REM-WP3.3 are satisfied.** BDD-PRV-006 and BDD-PRV-009, API, database, typecheck, contract, architecture and trace gates passed; no member-list/read/verify endpoint or lifecycle transition was added.
- [x] Revalidated WP3.1 runner and profile test-first: preserved red/green proves package-entry CLI resolution, candidate-specific evidence output, and removal of duplicate simulated consent steps.
- [x] Re-ran the API suite, typecheck, architecture, traceability, Phase 1 contracts and six runner tests; all passed (API: 35 passed, 1 existing skip).
- [x] Re-ran all five WP3.1-owned scenarios (BDD-PRV-006/009) on clean candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`: 31 steps, zero skipped.

**Task status:** `ACCEPTED — clean revalidation SHA 3828824f715cb977ff8b780135f1eb1e59a6ae83; implementation remains pinned to 529fa9a2dfe5bed9feaabdf24e37388834cb24d4`
**Candidate context:** candidate base `ca0630be7c4f124ee805191a44acead94dea2fdd`; test checkpoint `f97f6b3c4bd762305def65fad4ca53c1c2a2f4bd`
**Evidence path(s):** `evidence/phase1/remediation/wp3.1/2026-11-25-red-test.md`; `evidence/phase1/remediation/wp3.1/2026-11-25-implementation-record.md`; `evidence/phase1/remediation/wp3.1/live-bdd/`; `evidence/phase1/wp3.1/task-evidence.json`.

## Task 2 — REM-WP3.6 predecessor verification (revalidated)

- [x] Inspected WP3.6 source, task evidence, tests and historical candidate SHA; revalidated locally at HEAD `d9794cb6302a48857799c8e6ee312bfea0b9e285`.
- [x] No implementation changes were needed, so no new red test was warranted; existing acceptance tests cover the generic provider boundary.
- [x] Confirmed AES-256-GCM authenticated encryption and per-call randomized IV from implementation and tests.
- [x] Confirmed SFE1 envelope version and provider metadata; WP3.2 can use the provider interface without redefining generic crypto.
- [x] Confirmed focused tests assert tamper/wrong-key/version rejection and local-only provider disclosure.
- [x] Re-ran npm run test:unit --workspace @symphony/domain -- src/privacy/__tests__/pii-vault.test.ts: 12 passed.
- [x] Re-ran npm run typecheck:v4: passed.
- [x] Recorded outcomes in evidence/phase1/remediation/wp3.6/2026-11-23-execution-record.md.
- [x] WP3.6 predecessor behavior verified locally; final candidate SHA binding remains pending.

**Task status:** `PREDECESSOR REVALIDATED — FINAL SHA BINDING PENDING`
**Candidate context:** `d9794cb6302a48857799c8e6ee312bfea0b9e285` (dirty worktree; not final acceptance SHA)
**Evidence path(s):** evidence/phase1/remediation/wp3.6/2026-11-23-execution-record.md

## Task 3 — REM-WP3.3 Minimum required privacy-state persistence

- [x] Verified WP0.7 contract and WP1.2 transaction boundary; final candidate SHA binding remains pending.
- [x] Wrote API/repository tests before implementation; initial red failures are recorded in the WP3.3 execution record.
- [x] Traced the exact minimum consent fields and transitions to the privacy contract and existing schema.
- [x] Confirmed grant fields and withdrawn_at semantics; retention evaluation starts from the persisted timestamp.
- [x] Kept consent-dependent and statutory/legal-obligation data distinct; added no scheduler or numeric retention duration.
- [x] Confirmed the existing schema and RLS/grants suffice; no migration was needed.
- [x] Implemented and wired PostgreSQL consent persistence as the runtime API source of truth; the in-memory service remains test-only.
- [x] Implemented transactional grant/withdrawal and authenticated actor/tenant derivation with persisted-session authority checks.
- [x] Exposed hasActiveInTransaction for WP3.2 atomic consent-gated member writes.
- [x] Tested fresh-connection persistence, concurrency, repeated withdrawal, statutory-basis refusal, wrong actor and cross-tenant denial under restricted symphony_app.
- [x] Assigned end-to-end BDD-PRV-001/002 to WP3.2; WP3.3 alone does not claim member-operation acceptance.
- [x] Re-ran typecheck, architecture, traceability and Phase 1 contracts after the API/repository work.
- [x] Revalidated consent unit, repository/PostgreSQL, authenticated API/PostgreSQL, full DB/API, typecheck, architecture, traceability and Phase 1 contract gates on clean candidate `60c5aa319eb51306f08750a45d51c3e883fbccdd`.
- [x] Completed BDD-PRV-001/002 field, tenant/actor authority, transition/timestamp, test and minimization mapping; kept member-operation BDD acceptance assigned to WP3.2.
- [x] Recorded canonical task evidence and raw outputs under `evidence/phase1/wp3.3/` and `evidence/phase1/remediation/wp3.3/2026-11-26/`.

**Task status:** `ACCEPTED — exact implementation candidate 60c5aa319eb51306f08750a45d51c3e883fbccdd`
**Evidence path(s):** `evidence/phase1/wp3.3/task-evidence.json`; raw command outputs under `evidence/phase1/remediation/wp3.3/2026-11-26/`; historical TDD narrative at `evidence/phase1/remediation/wp3.3/2026-11-23-execution-record.md`.

## Task 4 — REM-WP3.2 Identifier encryption and blind index (after Task 2; then return to Task 1)

- [x] Verified WP3.6, WP0.7, WP1.2 and WP1.5 predecessor scope locally; final candidate binding remains pending.
- [x] Wrote normalization/key-separation tests before implementation and retained red results.
- [x] Implemented and tested NRC normalization and byte-preserving community-attested token handling; passport/birth-certificate indexes remain excluded.
- [x] Implemented tenant/type/version-scoped HMAC indexing and separate AEAD/HMAC keys through the OpenBao provider.
- [x] Added migrations 0036–0039 for key-version metadata, review limits and append-only rotation completion evidence; rollback preserves identifiers.
- [x] Implemented restricted-role PostgreSQL identifier persistence, authenticated API add/review response, tenant isolation and RLS.
- [x] Tested atomic consent/authority checks, duplicate candidates, no automatic merge, key-version rotation/reindex, completion audit and failure rollback.
- [x] Ran live BDD-PRV-003/004 through authenticated API, PostgreSQL and OpenBao: 2 scenarios / 15 steps passed.
- [x] Re-ran the full isolated DB suite (17 files / 97 tests), API suite (10 files / 39 passed / 1 skipped), domain suite (17 files / 234 passed / 1 skipped), and reindex CLI tests (4 passed).
- [x] Re-ran typecheck, architecture (203 modules / 479 dependencies), traceability (32 hard scenarios), and Phase 1 contract tests (112 passed).
- [x] Added a profile regression test; retained red against the old config (PRV-001/002 omitted and simulated consent steps imported), then green against the live profile.
- [x] Ran BDD-PRV-001/002 through authenticated member/enroller sessions, consent API, member API, and PostgreSQL persistence; BDD-PRV-003/004 also passed through the live API/PostgreSQL/OpenBao path: 4 scenarios, 31 steps, 0 skipped.
- [x] Re-ran full domain (234 passed/1 skipped), isolated DB (92 passed), and API (35 passed/1 skipped) suites; typecheck, architecture, trace, 112 Phase 1 contract tests, graph and runner checks passed.
- [x] Recorded canonical evidence and full outputs; the final live BDD run started clean and is bound to candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`.
- [x] WP3.2 accepted; return to Task 1 and revalidate WP3.1 on the clean candidate containing this evidence before beginning WP3.4.

**Latest verification:** evidence/phase1/wp3.2/task-evidence.json and `evidence/phase1/remediation/wp3.2/2026-11-26/`.
**Task status:** `ACCEPTED — exact candidate cb28de2d0516655f5ba47c4c3b5638a98c008f8e`
**Implementation commit:** `ab67eab38c202669763ec780eae30bac123e2807`
**Next task:** REM-WP3.4 key lifecycle and shredding.

## Task 5 — REM-WP3.4 Key lifecycle and shredding

- [x] Verified WP0.11 runtime matrix and accepted WP3.2 predecessor.
- [x] Audited provider composition by runtime/data-mode tuple; retained test/dev vs real/production distinction.
- [x] Characterized LocalDev provider restart behavior and per-key isolation in `packages/domain/src/privacy/__tests__/key-provider-lifecycle.test.ts`; focused result is retained.
- [x] Recorded initial blocker; owner decision resolved it and authorized the bounded model.
- [x] Recorded owner decisions and bounded transaction-evidence/key-lifecycle contract; no generic contribution subsystem or universal retention default.
- [x] Implemented bounded tenant-scoped evidence and lifecycle persistence with per-record controller-approved retention fields; no universal duration (implementation checkpoint only).
- [x] Implemented test/dev OpenBao Transit per-retention-unit keys and external destruction tombstone; runtime refuses decrypt after key destruction (implementation checkpoint only).
- [x] Re-ran focused unit, PostgreSQL and BDD-PRV-007 acceptance on clean exact candidate `e8795a07d1b75c46925d6af48167212341e235ea` and retained outputs.
- [x] Proved held/early records refuse shred; key-service failure does not falsely record success; retries are safe.
- [x] Proved shredded identity ciphertext is removed while pseudonymous facts remain, unrelated keys still decrypt, and pre-shred DB restore cannot restore decryption.
- [x] Ran typecheck, architecture, trace, Phase 1 contracts and WP3.4 graph predecessor checks on the candidate.
- [x] Recorded canonical `evidence/phase1/wp3.4/task-evidence.json` and candidate-bound command logs.
- [x] Accepted WP3.4 for the explicitly bounded test/dev contract; production custody, OpenBao backup recovery and legal/retention approvals remain outside acceptance.

**Task status:** `ACCEPTED — test/dev scope; clean exact candidate e8795a07d1b75c46925d6af48167212341e235ea`
**Implementation commit:** `b145ed74b608f5a4d5b32838fa4c95be87447c62`
**Evidence path(s):** `evidence/phase1/wp3.4/task-evidence.json`; `evidence/phase1/remediation/wp3.4/candidates/e8795a07d1b75c46925d6af48167212341e235ea/`

## Task 6 — REM-WP3.5 Residency and startup enforcement

- [x] Verified WP0.11, WP3.2 and WP3.4 predecessors are gate-passed ancestor commits; see `evidence/phase1/remediation/wp3.5/2026-11-26/green/predecessors.log`.
- [x] Wrote failing startup-composition acceptance tests before changing implementation and retained the red result in `.../red/startup-integration-red.log` and `.../red/bdd-prv-010-red.log`.
- [x] Implemented real-data residency refusal before readiness and listener binding.
- [x] Implemented refusal for unapproved key provider before listener/database pool creation.
- [x] Confirmed test/demo profiles reject real-data credentials/providers and the test profile requires synthetic-only local `_test` PostgreSQL targets.
- [x] Added approved/unapproved/missing/unknown/conflicting configuration cases; provider-positive configuration proceeds to the next required startup check without a residency refusal.
- [x] Proved rejected startup does not bind a listener or connect to the probe database in all refusal integration cases.
- [x] Executed BDD-PRV-010 against the actual API startup entry point; `When the application starts` now spawns `apps/api/src/main.ts` instead of calling the in-memory guard.
- [x] Retained red/green startup logs and implementation candidate SHA `97773d99a31dd58247a2d6b5a2ee7dda79458be4` in `evidence/phase1/remediation/wp3.5/2026-11-26/`.
- [x] WP3.5 formally accepted on exact candidate `c15cb59eaa14e5cac3450496a8156885df36f8ec`; canonical task evidence is `evidence/phase1/wp3.5/task-evidence.json`. Task 7 may now start.

**Task status:** `ACCEPTED — exact candidate c15cb59eaa14e5cac3450496a8156885df36f8ec`
**Implementation commit:** `97773d99a31dd58247a2d6b5a2ee7dda79458be4`
**Canonical task evidence:** `evidence/phase1/wp3.5/task-evidence.json`
**Fresh candidate outputs:** `evidence/phase1/remediation/wp3.5/candidates/c15cb59eaa14e5cac3450496a8156885df36f8ec/`

## Task 7 — REM-WP4.1 Purge target guard and inventory

- [x] Verified WP0.3 and WP0.5 gate-passed predecessor commits are ancestors of `c15cb59eaa14e5cac3450496a8156885df36f8ec`; see `evidence/phase1/remediation/wp4.1/2026-12-05/predecessors.log`.
- [ ] Wrote failing preflight/zero-destructive-SQL tests before changing implementation and retained the red result.
- [ ] Reconciled target DB/schema/marker with purge contract and policy matrix.
- [ ] Provisioned dedicated purge role only in disposable test DB.
- [ ] Proved purge role is not owner/superuser/CREATEDB/CREATEROLE/BYPASSRLS/DDL-capable.
- [ ] Proved purge credential cannot connect to production/other databases.
- [ ] Confirmed audit ledger is outside allowlist and protected from update/delete.
- [ ] Compared table/row allowlist against current migrations and FK inventory.
- [ ] Confirmed unknown/new/unclassified tables fail closed.
- [ ] Hardened trusted expected host/port source; caller cannot self-assert target identity.
- [ ] Guard validates profile, DB, schema, marker, role, privileges and inventory before SQL.
- [ ] Guard performs no destructive writes.
- [ ] Added zero-destructive-statement assertions for every refusal case.
- [ ] Added actual PostgreSQL role/privilege integration tests.
- [ ] Ran focused purge guard tests and DB inventory tests.
- [ ] Ran typecheck, architecture and traceability checks.
- [ ] Retained role grants, DB identity, marker and zero-write evidence.
- [ ] WP4.1 formally accepted before starting Task 8.

**Task status:** `READY TO START — predecessors pass; target guard, role, inventory and zero-write acceptance remain unimplemented.`
**Candidate SHA:** `________________`
**Evidence path(s):** `________________`

## Task 8 — REM-WP4.2 Transactional purge/reseed

- [ ] Verified accepted WP4.1 predecessor.
- [ ] Wrote failing transaction/rollback/tenant-scope tests before changing implementation and retained the red result.
- [ ] Implemented separate privileged transaction boundary.
- [ ] Preflight runs on same connection/target immediately before destructive SQL.
- [ ] Implemented explicit allowlisted tenant-predicated DELETE statements only.
- [ ] No TRUNCATE/CASCADE/DROP/schema-wide deletion/dynamic all-table deletion.
- [ ] Tenant context is transaction-local and parameterized.
- [ ] Wrong/unset tenant context deletes zero rows.
- [ ] Global catalogues and audit ledger are preserved.
- [ ] Deterministic seed restoration is implemented.
- [ ] Success audit is atomic with purge/reseed and immutable to purge role.
- [ ] Failure/refusal never records successful purge.
- [ ] Tested success, rollback, repeatability, RLS, catalogue preservation and audit.
- [ ] Tested using exact dedicated purge credentials on disposable PostgreSQL.
- [ ] Retained DB before/after inventory and candidate SHA.
- [ ] WP4.2 formally accepted before starting Task 9.

**Task status:** `NOT STARTED — WAITS FOR WP4.1 ACCEPTANCE`
**Candidate SHA:** `________________`
**Evidence path(s):** `________________`

## Task 9 — REM-WP4.3 Purge CLI and BDD

- [ ] Verified WP4.2 and WP0.9 predecessors.
- [ ] Wrote failing CLI/BDD acceptance tests before changing implementation and retained the red result.
- [ ] Implemented narrow CLI entry point.
- [ ] CLI cannot override target/tenant/table beyond approved contract.
- [ ] CLI is explicitly test-only and guarded.
- [ ] Executed BDD-PRV-011 through CLI/product path.
- [ ] Verified success/refusal/rollback/repeatability/audit/seed assertions.
- [ ] Retained CLI logs, BDD report and DB evidence.
- [ ] WP4.3 formally accepted before starting Task 10.

**Task status:** `NOT STARTED — WAITS FOR WP4.2 ACCEPTANCE`
**Candidate SHA:** `________________`
**Evidence path(s):** `________________`

## Task 10 — REM-WP6.2 Demo controls and server authorization

- [x] Verified WP0.6, WP2.2 and WP6.1 predecessors.
- [x] Wrote failing route/API/UI authorization tests before changing implementation; red/green chronology is retained with task evidence.
- [x] Used a generated synthetic demo actor and tenant fixture for acceptance; runtime deployment scope remains explicit and fail-closed.
- [x] Established server-side marker proof from the exact database name and comment.
- [x] Reset allowlist is one `demo_control_state` fixture row; no WP4 purge operation is called.
- [x] Implemented authenticated `GET /demo/status` and `POST /demo/reset`, mounted only in the demo profile.
- [x] Server derives actor/tenant from persisted session, not request claims.
- [x] Server verifies profile, environment, data mode, synthetic scope, app role, marker and fixture row.
- [x] Wrong actor, wrong tenant, production profile and wrong marker deny before mutation; live PostgreSQL assertions pass.
- [x] Positive reset changes only allowlisted synthetic demo control data; another tenant's row remains unchanged.
- [x] Added privacy-safe post-commit audit log and generic failure response.
- [x] UI requires explicit confirmation, identifies synthetic scope and does not claim success on denial.
- [x] Build flag only controls presentation; availability is separately authorized by the server.
- [x] Production-profile bundle excludes demo panel, status and reset endpoint fingerprints with raw flag true.
- [x] Added API authorization and real DB mutation/no-mutation tests.
- [x] Added component/client tests and served browser tests.
- [x] Executed BDD-UXW-010 and BDD-UXW-011 against browser, API, persisted session and disposable PostgreSQL.
- [x] Ran panel axe accessibility, API/workspace typecheck, architecture and traceability checks.
- [x] Retained API/DB/browser/build evidence and candidate SHA.
- [x] WP6.2 accepted on `fc4153e1552aa757e71585cd52c7f12566590958`; WP6.3 may begin as the next serial task.

**Task status:** `IMPLEMENTATION AND ACCEPTANCE PASSED`
**Candidate SHA:** `0ad3cac33c030bb180c8ca1848bc8ab13140517d`
**Evidence path(s):** `evidence/phase1/wp6.2/task-evidence.json`, `docs/phase1/DEMO_AUTHORIZATION_CONTRACT.md`

## Task 11 — REM-WP6.3 Capability and presentation acceptance

- [x] Verified WP6.1 predecessor.
- [x] Wrote and verified component/route/accessibility acceptance tests; live red/green iteration and final passing results are retained in the task evidence.
- [x] Read Feature 10 and all WP6.3-owned BDD scenarios.
- [x] Defined supported statuses and audience claims.
- [x] Completed text+shape status chip and safe unknown fallback.
- [x] Implemented accessible blocked-action explanations.
- [x] Blocked actions issue no request and do not imply executable capability.
- [x] Completed provenance drawer with authoritative supported fields only.
- [x] Implemented keyboard/focus management for drawer.
- [x] Implemented institutional audience wording without overstated verification claims.
- [x] Proved institutional API response and rendered DOM contain no PII canaries.
- [x] Proved synthetic fixtures are never presented as real records.
- [x] Added component tests for status, blocked actions and provenance.
- [x] Added audience/route/browser tests.
- [x] Executed WP6.3-owned BDD-UXW scenarios (009/013/015 and mapped 005; 003/004 remain proven by WP6.1).
- [x] Executed the five shared BDD-PRV-005 examples in the WP6.3 live profile; WP3.3 domain/API integration evidence remains retained separately.
- [x] Ran axe/accessibility tests on real routes.
- [x] Ran workspace build/tests, typecheck, architecture and traceability checks.
- [x] Retained reports and exact candidate SHA.
- [x] WP6.3 accepted before starting Task 12.

**Task status:** `ACCEPTED — exact candidate e031fe40570b7b9e6bebe66f99d77fdcb6815261`
**Candidate SHA:** `e031fe40570b7b9e6bebe66f99d77fdcb6815261`
**Evidence path(s):** `evidence/phase1/wp6.3/task-evidence.json`, `evidence/phase1/wp6.3/`

## Task 12 — REM-WP7.1 Gate command contract

- [x] Verified WP0.9 and WP0.12 predecessors.
- [x] Wrote failing validator tests before changing implementation; the contemporaneous result summary is retained at `evidence/phase1/wp7.1/red-test-first-summary.md`. The full raw transcript was not retained; the later baseline reconstruction is explicitly not treated as the original run.
- [x] Enumerated all required Phase 1 commands and intended targets.
- [x] Recorded prerequisites, environment and artifact expectations per command.
- [x] Validator checks exact required command inventory.
- [x] Validator checks command ordering where order matters.
- [x] Validator checks all package typechecks and V4 package coverage.
- [x] Validator checks BDD scenario/tag completeness and owner mapping.
- [x] Validator rejects skipped/@wip/zero-step/mocked-only acceptance.
- [x] Validator checks candidate SHA and evidence completeness.
- [x] Validator checks child process exit propagation.
- [x] Validator rejects ignored errors, swallowed promises and continue-on-error bypasses.
- [x] Added negative tests for failing child, spawn error, signal and missing executable.
- [x] Added tests for missing script, stale SHA, missing evidence and incomplete BDD report.
- [x] CI workflow static checks prove required gate is mandatory and retains its log on failure.
- [x] `npm run test:phase1:contracts` passes after red/green tests.
- [x] `npm run verify:phase1:contracts` passes.
- [x] `npm run typecheck:v4` passes.
- [x] `npm run build:workspace` passes.
- [x] `npm run verify:arch` passes.
- [x] `npm run verify:trace` passes.
- [x] Clean hosted CI run of the mandatory WP7.1 command-contract gate passes: run `47715660390`, candidate `59869e7edb7638488bed739b09e9e7c8a8d13397`, 131 tests plus feature sync and structural validation.
- [x] Required-child failure propagation is exercised by the passing CI contract test “passes the exact candidate SHA to WP1.7 and stops after a failed required child.”
- [x] Retained CI run ID, logs, reports, candidate SHA and archive checksums at `CI-Results/WP7.1/` and `evidence/phase1/wp7.1/ci-run-47715660390.md`.
- [x] WP7.1 formally accepted for the CI-reported candidate SHA above.

**Scope note:** this is WP7.1 command-contract acceptance. The full integrated `npm run verify:phase1` run and candidate-bound predecessor refresh remain WP7.2; WP8 remains the separate Phase 1 closure review.

**Task status:** `ACCEPTED — hosted WP7.1 command-contract CI run 47715660390`
**Candidate SHA:** `59869e7edb7638488bed739b09e9e7c8a8d13397 (CI-reported; local ancestry not verified)`
**Evidence path(s):** `evidence/phase1/wp7.1/task-evidence.json`, `evidence/phase1/wp7.1/ci-run-47715660390.md`, `CI-Results/WP7.1/`

## Final integrated closeout

- [ ] All direct predecessors of the integrated Phase 1 gate are accepted on the same candidate or explicitly revalidated for that candidate.
- [ ] Full integrated Phase 1 gate executed only after its prerequisites are ready.
- [ ] No required scenario is skipped, pending, `@wip`, zero-step or mocked-only.
- [ ] No test-only adapter is represented as product-path acceptance.
- [ ] All DB acceptance used disposable PostgreSQL and exact restricted roles.
- [ ] Task evidence files are candidate-SHA-bound and complete.
- [ ] Dependency graph updated only for approved technical relationship changes.
- [ ] BDD owner map updated only for approved ownership/path changes; frozen IDs preserved.
- [ ] Task ledger and this checklist agree.
- [ ] WP7.2 remains open until its own complete predecessor set passes.
- [ ] WP8 independent closure review completed separately; no self-declared Phase 1 closure.
- [ ] Final report lists accepted, tested-not-accepted, blocked and not-started tasks individually.

**Final candidate SHA:** `____________________________`
**Integrated gate evidence:** `____________________________`
**Independent reviewer:** `____________________________`
**Final disposition:** `NOT CLOSED / CLOSED AFTER INDEPENDENT REVIEW`
