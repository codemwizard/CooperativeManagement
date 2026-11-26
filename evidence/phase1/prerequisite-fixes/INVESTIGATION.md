# Phase 1 prerequisite fixture and runtime fixes

Candidate under test: `c46f2082a4308c514c9d756d923bcb4ec3d98aa0` (`test(phase1): fix fixture roles and OpenBao setup`).

## Findings and fixes

- **WP1.6 fixture authorization:** the live fixture created its isolated database and ran migrations as `symphony_migrator`, but did not temporarily grant the `symphony_outbox_writer` role required by the migration's `SET ROLE`. The fixture now checks `pg_has_role`, grants membership only when needed, runs the migration, and revokes membership in `finally`. It drops the isolated database if migration setup fails, preventing leaked fixture databases.
- **WP5.5 and WP6.1 runtime configuration:** the live API requires OpenBao Transit configuration. The test runners launched the API without starting a test key provider, so startup failed before their acceptance paths could run. A shared helper now starts the installed Windows OpenBao binary in dev mode on loopback, mounts Transit, creates disposable test-only encryption/HMAC keys, injects the required environment into the API process, and stops the process after the test. It is used by the WP5.4 login API, WP5.5 live BDD, and WP6.1 BDD and route runners.

## Verification on the committed candidate

| Check | Result | Retained output |
| --- | --- | --- |
| WP1.6 live Cucumber fixture | 9 scenarios, 85 steps passed | `wp1.6-live-cucumber.log` |
| WP5.5 live BDD-ENR-004 | 1 scenario, 15 steps passed | `wp5.5-command.log`, `wp5.5/` |
| WP6.1 live browser/API/PostgreSQL BDD | 12 scenarios, 71 steps passed | `wp6.1-bdd-command.log`, `wp6.1-bdd/` |
| WP6.1 served routes | 3 Playwright tests passed | `wp6.1-routes-command.log`, `wp6.1-routes/` |
| WP5.4 login API regression using the same OpenBao helper | 2 Playwright tests passed | `wp5.4-login-api-command.log` |
| `npm run typecheck:v4` | Passed | `typecheck-v4.log` |
| `npm run verify:arch` | Passed: 243 modules, 549 dependencies | `architecture.log` |
| `npm run verify:phase1:contracts` | Passed: 112 tests; graph and gate manifest valid | `phase1-contracts.log` |

## Gate boundary

These reruns clear the named WP1.6 fixture-authorization, WP5.5 runtime-configuration, and WP6.1 runtime-configuration failures. They do not make the aggregate Phase 1 BDD gate green: the previously retained aggregate run still has a WP6.3-owned `BDD-UXW-015` failure and other not-yet-accepted or filtered scenarios. No downstream implementation task was started in this work.

The canonical WP1.6, WP5.5, and WP6.1 task-evidence records remain pinned to their previously verified implementation candidates. This investigation is supplementary evidence for the shared test-runner fix; changing those closure records to candidate `c46f208…` would require rerunning each task's full exact-candidate closure procedure, not merely replacing its commit field.
