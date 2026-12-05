# Clean-checkout dependency install attempt — 2026-11-25

The exact candidate's source was clean at `529fa9a2dfe5bed9feaabdf24e37388834cb24d4`. `npm ci` was attempted before candidate tests:

1. Default cache: failed with `EPERM` while reading a user-profile npm cache object; npm also reported Windows `EPERM` cleanup warnings for the partial install.
2. Fresh task-local cache (`%TEMP%\npm-cache-wp31-31d3a59`): sandboxed run failed with `EACCES` fetching `zod-3.25.76.tgz` from `registry.npmjs.org` and the same partial-install cleanup warnings.
3. Retried the fresh-cache install with network escalation: failed with `ECONNRESET` during registry fetch and Windows `EPERM` cleanup warnings.

No package is missing from the project manifest or the already-installed project dependency tree. `npm ls --depth=0` passed in the implementation worktree at the same code commit and its exact installed versions are retained in `npm-dependencies-installed.log`. Candidate tests ran against that installed project dependency tree via an ignored local `node_modules` junction; no dependency or lockfile was changed. The registry failure is an environment reproducibility limitation for a fresh install, not a package-resolution or implementation failure.

## Superseding dependency upgrade verification — 2026-12-05

The 2026-11-25 observations above describe the earlier candidate and dependency set; they are historical and do not describe the current security-upgrade worktree. Workspace manifests and lockfiles now consistently use Zod 4.6.7, Kysely 0.29.9 and React Router DOM 7.18.7. Zod 3 and Kysely 0.27 / React Router DOM 6 workspace copies were removed. `npm install --package-lock-only --ignore-scripts` and a clean `npm ci` both completed successfully. `npm ls zod kysely react-router-dom --all` showed only the upgraded versions.

Validation after the upgrade: `npm run test:unit` passed (243 passed, 1 skipped); `npm run typecheck:v4` passed; API tests passed (51 passed, 1 skipped); workspace tests passed (12 passed). The full DB suite ran against the configured Phase 1 test database, with 89 passed, 9 failed, and 0 skipped. Its failures were in the migration-runner integration suite (including migration 0013/RLS and missing expected schema objects); they remain open and are not represented as dependency-upgrade passes.
