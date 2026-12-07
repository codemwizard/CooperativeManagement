# Phase 1 Gate Command Inventory

The aggregate runs from the repository root through `tools/run_phase1_gate.mjs`, serially and in the order below. It uses the committed lockfile and the pinned Node 26.7.0/npm 12.2.0 toolchain. Set `PHASE1_CANDIDATE_SHA` to the full SHA of the clean candidate before starting. `verify:wp1.7` receives that SHA explicitly. Root `.env.local` and `.env` are loaded for the aggregate; the DB workspace command also loads both files itself so its direct invocation has the same test configuration. The WP7.1 CI job retains its command-contract log in `artifacts/` even on failure. WP7.2 owns integrated-gate CI artifacts.

| Order | Command | Owner and purpose | Prerequisites and environment | Expected output/evidence | Safe execution |
| --- | --- | --- | --- | --- | --- |
| 1 | `npm run verify:phase0` | Foundation checks and legacy floor | Pinned Node/npm; local PostgreSQL lifecycle for CI | Full command log and Phase 0 evidence | Developer machine; isolated test DB in CI |
| 2 | `npm run verify:phase1:contracts` | Script, behavior, and evidence contract tests | Installed lockfile dependencies | Vitest output and validator summary | Developer machine |
| 3 | `npm run verify:phase1:predecessors` | Verify accepted WP2.2/WP5.3 dependency records and ancestry | Clean candidate checkout | Predecessor verifier output | Developer machine |
| 4 | `npm run verify:wp1.7 -- <candidate-sha>` | Exact-candidate WP1.7 verifier | Clean worktree; candidate SHA; isolated PostgreSQL evidence already retained | Exact SHA and evidence validation output | Developer machine; verifier is read-only |
| 5 | `npm run typecheck:v4` | Typecheck all six V4 workspaces | Installed lockfile dependencies | TypeScript output | Developer machine |
| 6 | `npm run verify:arch` | Enforce package dependency boundaries | Installed lockfile dependencies | Dependency-cruiser output | Developer machine |
| 7 | `npm run test:unit` | Domain unit suite | Installed lockfile dependencies | Vitest suite counts | Developer machine |
| 8 | `npm run build:workspace` | Build the V4 workspace application after all package typechecks | Installed lockfile dependencies | TypeScript and Vite build output | Developer machine |
| 9 | `npm run test:db:migrations` | Migration gate from an empty isolated DB | `.env.local`/`.env`; disposable PostgreSQL; migration/admin test URLs | Migration suite log | Disposable test PostgreSQL only |
| 10 | `npm run test:db --workspace @symphony/db` | Full DB package and live integration suite | `.env.local`/`.env`; isolated admin/app/migration test URLs | Vitest suite counts and DB logs | Disposable test PostgreSQL only |
| 11 | `npm run test:api` | API workspace tests | Installed lockfile dependencies; isolated DB where integration tests require it | Vitest suite counts | Developer machine with test DB for live integration |
| 12 | `npm run test:workspace` | Workspace package tests | Installed lockfile dependencies | Vitest suite counts | Developer machine |
| 13 | `npm run test:wp6.1` | Served route and accessibility acceptance | Isolated test DB and browser dependencies | Route report, screenshots and accessibility output | Disposable test stack |
| 14 | `npm run test:bdd:phase1` | Frozen mapped Phase 1 Cucumber scenarios | `.env.local`/`.env`; isolated test roles, services, and DB | Scenario/step report and retained Cucumber artifacts | Disposable test stack only |
| 15 | `npm run verify:wp1.6` | WP1.6 exact candidate closure verifier | Candidate-bound WP1.6 evidence | Verifier output | Developer machine; verifier is read-only |
| 16 | `npm run verify:wp6.1` | WP6.1 exact candidate closure verifier | Candidate-bound WP6.1 evidence | Verifier output | Developer machine; verifier is read-only |
| 17 | `npm run test:wp5.5` | Frozen temporary-credential BDD acceptance | `.env.local`/`.env`; isolated test services and DB | BDD report and artifacts | Disposable test stack only |
| 18 | `npm run verify:trace` | Feature/scenario traceability | Installed lockfile dependencies | Traceability summary | Developer machine |
| 19 | `npm run test:a11y` | Rendered workspace accessibility checks | Browser dependencies and served app | Playwright report/screenshots | Developer machine with test stack |
| 20 | `npm run test:login:api` | No-mock browser-to-API login acceptance | `.env.local`/`.env`; isolated auth/test DB and browser | Playwright report and artifacts | Disposable test stack only |
| 21 | `npm run verify:legacy-floor` | Preserve Phase 0 legacy checks | Python and Node toolchains | Build, oracle, and Vitest output | Developer machine |
| 22 | `npm run test:e2e` | Existing full E2E suite | Browser dependencies and test server | Playwright report and traces | Developer machine with test stack |

No command uses optional-script semantics. The aggregate awaits each child and exits nonzero on a spawn error, rejected child process, signal, or nonzero exit. CI's WP7.1 job runs the command-contract gate on every configured CI event and retains its output with `if: always()`. The full aggregate CI composition and its candidate-bound acceptance artifacts are owned by WP7.2.
