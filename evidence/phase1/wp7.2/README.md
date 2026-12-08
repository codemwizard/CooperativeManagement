# REM-WP7.2 integrated CI gate

WP7.2 adds a single clean-checkout GitHub Actions job that provisions isolated PostgreSQL 18 and OpenBao test services, installs the pinned Node/npm toolchain, provisions restricted roles, applies candidate migrations to the fresh test database, installs Chromium, and runs `npm run verify:phase1`. The job retains the migration and aggregate raw logs plus `artifacts/phase1-ci-evidence.json` for either result. The evidence writer and verifier use the REM-WP0.12 task evidence schema; migration setup, service health, aggregate, and role-finalizer outcomes are recorded separately.

The WP7.1 hosted run is retained on SHA `59869e7edb7638488bed739b09e9e7c8a8d13397`, which is unavailable in this local Git object database after the PR integration. The predecessor verifier accepts only this documented hosted-CI case with its recorded passed command/artifact, and the integrated gate reruns the WP7.1 contract tests on the current candidate.

## Candidate-bound WP1.7 refresh

The exact WP1.7 verifier requires a clean implementation candidate and permits only WP1.5/WP1.6/WP1.7/WP2.1–WP2.4/WP2.6 evidence changes after that candidate. Therefore refresh WP1.7 after the WP7.2 implementation has a clean commit and before pushing the final evidence candidate:

1. Record that implementation commit as the WP1.7 evidence candidate, run WP1.7's required integration and BDD commands against it with the isolated test services, and retain their raw outputs beneath `evidence/phase1/wp1.7/`.
2. Commit the refreshed WP1.7 evidence with `gate_verified: pending`, then run `node tools/verify_wp1_7_closure.mjs <implementation-sha> --preflight` on the clean evidence commit.
3. Mark `gate_verified: passed`, commit only the WP1.7 evidence update, and run `npm run verify:wp1.7 -- <implementation-sha>` from the clean final candidate. The aggregate runner then reads that exact SHA from the WP1.7 evidence record while `PHASE1_CANDIDATE_SHA` remains the final WP7.2 CI candidate.
4. Push only after the final evidence candidate is clean. The integrated job binds the full acceptance run and WP7.2 artifact to that candidate SHA.

The complete integrated job has not passed yet. WP7.2 remains open until a hosted run passes, its raw log and evidence artifact are reviewed, and a separate WP8 closure review is recorded.
