# REM-WP7.2 integrated CI gate

## Acceptance status

The integrated Phase 1 gate passed on candidate `376ce0fa1aaae1e4e1820a430d5979ab831c1e11` in GitHub Actions run `48183942789`, attempt 1. The retained CI evidence binds both the Phase 0 and Phase 1 evidence artifacts to that candidate. The gate ran all 22 ordered `verify:phase1` commands, including 35/35 mandatory Phase 1 BDD scenarios, the WP1.6/WP1.7/WP6.1 exact-candidate checks, 374/374 legacy-floor tests, and 35/35 Playwright tests. The standalone command-contract job passed 162/162 tests. See the hosted bundle under `CI-Results/wp7.2-Pass` and the independent review `evidence/phase1/reviews/phase1-review-376ce0fa1aaa-gemini-4-hydrogen-v1.md`.

WP8's independent review disposition for the same candidate is PASS. Its report and the associated 231-file SHA-256 manifest are retained under `evidence/phase1/reviews/`. This README records the follow-up disposition for the two documentation/coverage observations below; the independent report remains an unchanged historical review artifact.

## Follow-up to WP8 observations

### README status drift

This document previously said the hosted gate had not passed and that WP7.2 remained open pending hosted CI and WP8. That status was stale: run `48183942789` passed on the candidate above, and the separate WP8 review also passed. The acceptance status at the top of this document supersedes that old sentence.

### Dedicated database suites

The WP8 report's statement that both WP4.2 and WP6.2 dedicated database tests were skipped in the integrated run needs a correction:

- **WP4.2:** the shared `test:db --workspace @symphony/db` suite reports six skipped purge-seed cases when its dedicated admin/purger database URLs are absent. The integrated Phase 1 gate does not invoke `verify:wp4.2`. WP4.2's separate exact-candidate task evidence records `npm run verify:wp4.2` passing all six purge scenarios on candidate `41f69be1367958beebe8b275dea36f1591e4f81e` (`evidence/phase1/wp4.2/task-evidence.json`). This is predecessor acceptance evidence, not a same-candidate rerun in the WP7.2 job.
- **WP6.2:** the generic `test:api` invocation skips its dedicated PostgreSQL test when the `WP6_2_DEMO_*` URLs are unset. The integrated gate later invokes `tools/run_wp6_2_demo_tests.mjs` as the `wp62` BDD owner profile; the retained gate log shows `demo-reset-postgres.integration.test.ts` passing in that dedicated runner. WP6.2's task evidence also retains separate exact-candidate API, workspace, BDD, and production-bundle acceptance on candidate `cbb26f29c7ae525b136f29b119c518ffc44f1c51` (`evidence/phase1/wp6.2/task-evidence.json`).

The `/workspace/context` proxy emitted two non-fatal `ECONNREFUSED` warnings in the integrated E2E log because the mocked-login browser test redirects into a Vite proxy route without starting the API server. The E2E tests passed, and API-backed workspace-context behavior is exercised by the retained API and BDD acceptance runs. This is a test-environment warning, not a failed CI check.

## Historical implementation note

The WP7.1 hosted run is retained on SHA `59869e7edb7638488bed739b09e9e7c8a8d13397`, which is unavailable in this local Git object database after PR integration. The predecessor verifier accepts only the documented hosted-CI case with its recorded passed command/artifact; the integrated gate also reran WP7.1 contract tests on the candidate.
