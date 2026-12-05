# Test-first evidence — full DB suite role bootstrap

Command: `npx vitest run tests/tooling/phase0_scripts.test.ts`

The initial red run failed two new contracts: the `test:db:isolated` package script was undefined, and the migration gate had no `--full-db` mode / selection for the full database package suite. The red Vitest result was 2 failed, 9 passed, 1 skipped.

Added the `test:db:isolated` entry point and extended the existing safe temporary-role bootstrap to choose the full database suite when explicitly requested. The same focused contract file then passed 11 tests with 1 skipped; green output is `isolated-db-wrapper-contracts-2026-11-24.log`.

The full isolated suite passed 17 files / 97 tests; see `full-db-isolated-2026-11-24.log`. The direct workspace script still fails because it bypasses the temporary-role bootstrap.
