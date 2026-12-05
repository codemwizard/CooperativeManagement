# Test-first evidence — reindex batch summary

Command: `npx vitest run tests/tooling/identifier_reindex_cli.test.ts`

Before the helper was added, the new batch-summary test failed because `summarizeIdentifierReindexBatches` was not exported. The red run had 1 failed and 3 passed. The helper now counts nonempty processed batches, excludes the terminal zero-row completeness probe, records one batch for a no-op tenant check, and rejects invalid counts. The suite passes 4/4; green output is `reindex-cli-tests-2026-11-24.log`.
