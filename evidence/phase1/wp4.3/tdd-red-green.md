# WP4.3 test-first record

Candidate-independent red/green record for REM-WP4.3. The exact passing candidate and retained acceptance artifacts are recorded in `task-evidence.json` after the implementation commit.

## Red

- Before the CLI module existed: `npx vitest run src/__tests__/purge-seed-cli.test.ts --reporter=verbose` failed at module resolution (`../purge-seed-cli.js` absent).
- Before root script/profile/runner wiring existed: `npx vitest run tests/tooling/wp4_3_contracts.test.ts --reporter=verbose` failed for missing `purge:seed`, WP4.3 map ownership, Cucumber profile, and runner dispatch.
- Before correcting the dependency policy: the added table-order contract failed because `evidence_versions` appeared after `evidence_items`. The live disposable-PostgreSQL scenario independently failed with PostgreSQL FK violation `evidence_versions_evidence_item_id_fkey`.
- After changing the execution order, the broad Phase 1 contract suite exposed a validator assumption that conflated classification order with foreign-key execution order. Its order check failed until it was changed to compare exact table sets while preserving the separately declared dependency order.

## Green

- CLI config tests: 12/12 passed.
- WP4.3 CLI/BDD and deletion-order contract tests: 4/4 passed.
- DB workspace typecheck passed.
- `npm run verify:phase1:contracts`: 113/113 tests passed; canonical feature sync, dependency graph, gate manifest, runtime modes and migration inventory checks passed.
- `npm run verify:wp4.2`: passed on a disposable PostgreSQL 18 cluster after the order correction; 48 migrations, migration suite, tenant-RLS suite, six WP4.2 integration scenarios, and zero destructive statements outside the disposable cluster.
- `npm run verify:wp4.3`: passed on a separate disposable PostgreSQL 18 cluster; BDD-PRV-011 passed 1 scenario / 7 steps, persisted row/catologue/role/audit assertions passed through a separate admin connection, and traceability passed.

No root `.env` or `.env.local` credential values were written into evidence. The verifier removed both temporary PostgreSQL clusters. No remote Git operation was performed.

## Seed baseline follow-up

- Tightening the acceptance to require a nonempty capability catalogue first failed the live BDD: migration-only setup left `capability_registry` empty.
- The disposable-cluster verifier now runs the repository's existing `db:seed:capabilities` command against its isolated temporary target before the purge fixture is created. This establishes a realistic catalogue to prove is preserved, without modifying shared DB configuration.
- The contract now requires that seed command and a nonempty capability catalogue assertion; catalogue snapshots (including `position_catalog`) are compared after the real purge CLI runs.
- The deterministic fixture assertion also compares the exact WP4.2 tenant and organization names, and role acceptance checks superuser, database/role creation, RLS bypass, and app-role membership flags.
