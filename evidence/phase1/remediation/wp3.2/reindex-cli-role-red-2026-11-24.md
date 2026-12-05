# Test-first evidence — identifier reindex role guard

Command: `npx vitest run tests/tooling/identifier_reindex_cli.test.ts`

Before implementation, the new role-guard acceptance test failed as expected:

```text
FAIL identifier re-index database role guard > accepts only the non-superuser non-BYPASSRLS symphony_app role
TypeError: assertRestrictedIdentifierReindexRole is not a function
Tests: 1 failed | 2 passed
```

The exported role assertion and CLI database-role query were then added. The same test file passed 3/3 on the current worktree. Green output: `reindex-cli-tests-2026-11-24.log`.

This is current dirty-worktree TDD evidence, not clean-candidate acceptance evidence.
