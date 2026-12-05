# REM-WP3.2 execution record — initial 2026-11-23 record

> **Current status as of 2026-11-24:** this record’s initial status and gap list below describe the earlier partial state and are superseded by the [latest revalidation](2026-11-24-status.md). The authenticated identifier API, OpenBao composition, rotation/audit path and API+PostgreSQL BDD now pass locally. Formal acceptance is pending clean exact-candidate evidence. The full DB suite now passes with the isolated temporary-role wrapper; the direct invocation still bypasses it.

## Contract audit and test-first evidence (historical entry from 2026-11-23)

- Authoritative source: `docs/phase1/PRIVACY_CONTROL_CONTRACT.md`, REM-WP3.2 section.
- Before helper corrections, the focused contract test failed for vertical/form-feed whitespace treatment and for including a key-version component in the HMAC input. The raw failing output was not retained at that time; the observed failures and correction are recorded here.
- Corrected helper preserves the contract's explicit edge set (ASCII space, tab, CR, LF), rejects remaining control characters, keeps community tokens case-sensitive/UTF-8 exact, and encodes `domain || tenant UUID bytes || type length || type || normalized value`. Key version selects the HMAC secret and is persisted separately.
- Current focused rerun: `npm run test:unit --workspace @symphony/domain -- src/privacy/__tests__/blind-index-contract.test.ts` — 8/8 passed (2026-11-23 13:56 local).
- Persistence test-first run: focused DB test was RED because `postgres-identifier-repository.js` did not yet exist. That first red output was returned in-session but not saved as a raw file.
- First PostgreSQL run then failed because the isolated database lacked migration 0036. The isolated configured `*_test` database was migrated using `MIGRATION_TEST_DATABASE_URL`; output confirmed exactly `0036_wp3_2_identifier_key_versions.sql` applied.
- The next run exposed a fixture authority defect (no active enroller session). After fixing the fixture, the integration passed. It now checks unauthorized actor and missing consent rejection; encrypted/index metadata persistence; successful decrypt; fresh restricted-role connection read; same-tenant advisory candidate IDs; cross-tenant no-match; and unknown index key-version fail-closed behavior.
- Full DB package suite: `evidence/phase1/remediation/wp3.3/full-db-suite.log` — 17 test files / 97 tests passed, including the WP3.2 app-role integration. The migration gate passed 3 files / 19 tests.
- API package suite after provider exports: 10 test files / 38 tests passed; full output retained at `evidence/phase1/remediation/wp3.2/api-suite.log`.
- `npm run typecheck:v4` completed without diagnostics after repository changes. `npm run verify:arch` passed (197 modules / 461 dependencies); `npm run verify:trace` passed; `npm run verify:phase1:contracts` passed 112 tests and confirmed the 46-node dependency graph is acyclic.
- `npm run typecheck:v4` first exposed missing provider exports and interface mismatches; provider aliases and adapters were corrected. The subsequent typecheck command completed without diagnostics.

## Implementation added (historical entry from 2026-11-23)

- `migrations/0036_wp3_2_identifier_key_versions.sql`: additive provider and blind-index version columns plus a versioned lookup index. Existing rows remain untouched with NULL versions; no blind-index query includes them.
- `packages/domain/src/index.ts`: exports the local provider and explicit `PiiKeyProvider` alias, avoiding collision with the kernel's separate `KeyProvider` port.
- `packages/db/src/repositories/postgres-identifier-repository.ts`: tenant transaction, active enroller session and active consent checks, randomized encrypted insert, active-key HMAC persistence, and tenant/type/version candidate lookup with support for at most two versions. Results expose only person and identifier IDs. Writes and consent checks share one transaction.
- `packages/db/src/__tests__/postgres-identifier-repository.integration.test.ts`: restricted app-role PostgreSQL integration for consent, actor authority, encrypted persistence, tenant scoped duplicate candidates and missing-version fail-closed behavior. Atomic rollback injection remains untested.
- `packages/db/src/index.ts`: exports the repository API.
- Implementation plan now explicitly states community edge trimming and that key version is separately stored rather than included in HMAC message bytes.

## Known gaps / stop conditions (as of 2026-11-23; superseded by the latest revalidation)

- The repository integration test does not yet verify injected-failure rollback or run the mapped BDD scenarios through API+PostgreSQL. It proves repository behavior only.
- No API route is implemented or wired. The existing runtime provider is `LocalDevKeyProvider` and its metadata says `not_for_production`; do not compose it in production or imply production key custody. A production-safe key provider/composition remains an explicit dependency for live API deployment.
- Current supported-key ring constructor enforces one or two keys and active membership. It does not yet prove configured HMAC material differs from encryption material for a non-local provider.
- No actual re-index operation or retirement check exists. The current repository supports dual-version lookup only; full WP3.2 rotation acceptance remains open.
- The full DB suite log includes the WP3.2 integration test and passed 17 files / 97 tests.
- No clean candidate SHA exists; all evidence is local dirty-worktree evidence.
