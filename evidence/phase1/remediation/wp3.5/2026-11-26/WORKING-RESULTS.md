# REM-WP3.5 working results

**Implementation checkpoint:** `97773d99a31dd58247a2d6b5a2ee7dda79458be4` (`feat(wp3.5): enforce residency startup policy`). The working tree contains subsequent test-command, acceptance-test, checklist and evidence changes, so these results are not represented as a clean exact-candidate closure.

## Root cause and correction

`RUNTIME_PROFILE` composition was validated before API listener bind, but real-data startup did not enforce the selected residency region or actual deployment key-provider class. The domain `DataModeGuard` also had a hardcoded Zambia allowlist and the BDD step tested only that in-memory helper. Test-mode API startup accepted any database URL and did not require an explicit test provider class.

The startup path now validates a versioned, deployment-supplied residency allowlist and selected region, a profile-matched key-provider class, an HTTPS non-loopback OpenBao endpoint and its required Transit configuration. Staging and production fail before pool creation/listener bind on policy or provider failure. Database-backed test mode is restricted to loopback PostgreSQL databases ending in `_test`, `SYNTHETIC_ONLY=true`, and the `test-development` provider class. Demo mode requires a `_demo` database, synthetic-only data, and its development provider class. The old domain guard now requires an explicit region set and fails closed without a configured set. `BDD-PRV-010` now starts the real API entry point.

Deployment configuration remains an operator assertion. These tests do not prove physical hosting location, cloud account placement, legal approval of a region, backup location, or production key custody. No real-data service was contacted or started.

## Test-first and regression results

| Check | Result | Evidence |
| --- | --- | --- |
| Startup integration red | 3 expected policy assertions failed against old startup behavior; approved region reached later composition | `red/startup-integration-red.log` |
| BDD-PRV-010 red | Actual API startup did not return the expected stable residency refusal | `red/bdd-prv-010-red.log` |
| Domain region-policy red | Two assertions exposed the hardcoded `ZM` region policy and missing-policy behavior | `red/domain-policy-red.log` |
| Test database boundary red | Production-named remote database was not rejected by the test profile | `red/database-target-red.log` |
| WP3.5 startup acceptance | 9 passed, 0 skipped; covers missing, unapproved, approved region configuration, provider mismatch, loopback provider, profile mismatch and test database target; refusal cases assert no listener and no probe-database connection | `green/startup-integration-green.log` |
| BDD-PRV-010 | 1 scenario, 5 steps passed through actual API startup | `green/bdd-prv-010-green.log` |
| Full API suite | 44 passed, 1 existing skipped | `green/api-suite.log` |
| Domain unit suite | 243 passed, 1 existing skipped | `green/domain-suite.log` |
| WP5.5 live BDD | 1 scenario, 15 steps passed | `green/wp5.5-command.log` |
| WP6.1 live BDD | 12 scenarios, 71 steps passed | `green/wp6.1-bdd-command.log` |
| WP6.1 route acceptance | 3 Playwright tests passed | `green/wp6.1-routes-command.log` |
| WP5.4 login API regression | 2 Playwright tests passed | `green/wp5.4-login-api.log` |
| `npm run typecheck:v4` | Passed | `green/typecheck-v4.log` |
| `npm run verify:arch` | Passed: 244 modules, 556 dependencies | `green/architecture.log` |
| `npm run verify:trace` | Passed: all 32 hard, non-WIP scenarios mapped | `green/traceability.log` |
| `npm run verify:phase1:contracts` | Passed: 112 tests, graph and manifest checks | `green/phase1-contracts.log` |
| WP3.5 direct predecessors | WP0.11, WP3.2 and WP3.4 evidence says passed; each recorded commit is an ancestor | `green/predecessors.log` |

The reusable commands `npm run test:wp3.5:startup` and `npm run test:bdd:wp3.5` are present in the current working tree and were used for the latest focused acceptance run.

## Current closeout state

Implementation is checkpointed at `97773d9`; focused startup, BDD, API, domain and static checks pass. The latest two reusable test commands, their final acceptance logs, and checklist edits are uncommitted because the Git commit request was rejected by the Codex automatic approval service after its usage limit. The worktree is therefore not clean, and the exact-candidate gate is still **pending**. Do not mark WP3.5 gate-passed or begin WP4.1 based on this working record alone. Commit the remaining acceptance evidence and checklist updates, rerun the focused checks on that clean evidence candidate, then add the canonical WP3.5 task record and apply the final verifier if one is introduced by the closure plan.
