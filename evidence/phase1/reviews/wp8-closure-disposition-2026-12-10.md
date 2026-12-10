# REM-WP8 closure disposition and follow-up

**Independent review candidate:** `376ce0fa1aaae1e4e1820a430d5979ab831c1e11`
**Hosted gate:** GitHub Actions run `48183942789`, attempt 1
**Independent report:** [`phase1-review-376ce0fa1aaa-gemini-4-hydrogen-v1.md`](phase1-review-376ce0fa1aaa-gemini-4-hydrogen-v1.md)
**Candidate manifest:** [`376ce0fa1aaa/sha256-manifest.json`](376ce0fa1aaa/sha256-manifest.json)
**Disposition:** **PASS — REM-WP8 accepted for the WP7.2 gate candidate.**

## Independent review and hosted acceptance

The independent report records a clean-context review of candidate `376ce0fa1aaae1e4e1820a430d5979ab831c1e11`, verifies the review-index SHA-256 as `ba815721cae68442d94ad22100e5d9cd7f34280cd99afb12d606d15e42c6f42f`, and records a PASS disposition. Hosted run `48183942789` passed all 22 ordered Phase 1 commands, all 35 mandatory Phase 1 BDD scenarios, 35/35 Playwright tests, 374/374 legacy-floor tests, and the 162-test command-contract suite. The candidate-bound hosted evidence verifier passes locally against the retained `CI-Results/wp7.2-Pass` bundle; see [`wp7.2-hosted-evidence-376ce0f.log`](wp8-follow-up-2026-12-10/wp7.2-hosted-evidence-376ce0f.log).

The independent reviewer report is retained unchanged. This follow-up records how its non-blocking observations were resolved and distinguishes that original candidate from later evidence-only and tooling follow-up commits.

## Follow-up findings

### Finding 1 — `/workspace/context` proxy warnings

The two Vite `ECONNREFUSED` warnings arose in the mocked-login E2E path, where the browser navigates to the workspace without a local API server. The browser checks passed and the API-backed workspace-context path is exercised in the integrated API/BDD checks. This remains a non-blocking test-environment warning; no product failure was observed.

### Finding 2 — stale WP7.2 status documentation

[`wp7.2/README.md`](../wp7.2/README.md) now records the passed hosted run and WP8 PASS. It no longer says that the integrated gate or review is pending. The report remains a historical record of what it found at the time of review.

### Finding 3 — dedicated database coverage boundary

The observation is refined as follows:

- WP4.2's six purge tests are skipped in the generic `@symphony/db` suite when dedicated purge database URLs are absent. WP7.2 does not invoke `verify:wp4.2`; separate WP4.2 exact-candidate evidence records all six scenarios passing on `41f69be1367958beebe8b275dea36f1591e4f81e`. This is predecessor evidence, not a same-candidate WP7.2 rerun.
- WP6.2's one dedicated PostgreSQL test is skipped in the generic `test:api` invocation when its dedicated URLs are absent. The integrated BDD owner-profile runner then invokes `tools/run_wp6_2_demo_tests.mjs`; the hosted aggregate log records `demo-reset-postgres.integration.test.ts` passing. Separate WP6.2 exact-candidate acceptance is recorded on `cbb26f29c7ae525b136f29b119c518ffc44f1c51`.

The generic-suite skip is real for both tests, while the integrated job also has a dedicated WP6.2 run. The README now states this split explicitly.

## Post-review delta checks

The feature-branch follow-up after candidate `376ce0f` changed the WP7.2 README, exact-candidate evidence-scope handling/tests, and local gate setup/wiring; it did not change application-runtime source. I reviewed that scoped diff and reran the Phase 1 contract suite and production build. The complete local `npm run verify:phase1` aggregate then passed on clean candidate `fea3b18da00f38df9b654afe63dda630a394f09b`, with 35/35 mandatory BDD scenarios, 35/35 E2E tests, and the legacy floor reporting 374 passed / 1 environment-gated skip. Its raw output is retained at [`phase1-integrated-local-fea3b18.raw.log`](wp8-follow-up-2026-12-10/phase1-integrated-local-fea3b18.raw.log).

The WP1.6, WP1.7 and WP6.1 exact-candidate verifiers were rerun on predecessor candidate `b156da33e908162e75a1d77cabc2dbf4843cce20` against evidence HEAD `fea3b18da00f38df9b654afe63dda630a394f09b`; all passed. Their raw outputs and the hosted-evidence verification output are retained under [`wp8-follow-up-2026-12-10/`](wp8-follow-up-2026-12-10/).

The independent report's PASS applies to candidate `376ce0f…` and hosted run `48183942789`; the local delta run is additional regression evidence and is not represented as a second independent review or hosted CI run. The review ledger is updated in a separate follow-up commit, as required by the independent review procedure.
