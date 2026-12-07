# WP7.1 Local Verification — 6edabdbe

- Candidate source commit: `6edabdbe8cbc2e1fdc730ffafd94229ec5a527bd`
- Branch: `codex/phase1-wp7-1-gate-command-contract`
- Result: all WP7.1 local checks listed below passed on this commit.

| Check | Result | Raw output |
| --- | --- | --- |
| `npm run verify:phase1:contracts` | 131 tests passed; 10 feature pairs synchronized; structural validator passed | `phase1-contracts-6edabdbe.raw.log` |
| `npm run typecheck:v4` | Passed across all six V4 workspaces | `typecheck-v4-6edabdbe.raw.log` |
| `npm run build:workspace` | Passed | `build-workspace-6edabdbe.raw.log` |
| `npm run verify:arch` | Passed; no dependency violations | `architecture-6edabdbe.raw.log` |
| `npm run verify:trace` | Passed | `traceability-6edabdbe.raw.log` |

## Status update

This local report predates the hosted result and its “CI pending” conclusion is superseded by [CI run 47715660390](ci-run-47715660390.md). That run records the WP7.1 command-contract gate as passed on CI-reported SHA `59869e7edb7638488bed739b09e9e7c8a8d13397`. The local checks above were performed at source commit `6edabdbe8cbc2e1fdc730ffafd94229ec5a527bd`; the hosted SHA and current local HEAD are recorded separately in the CI reconciliation. WP7.2's integrated gate and WP8's independent review remain separate work.

The previously captured `red-run.raw.log` is a reconstruction against the pre-implementation baseline, not a test of this commit. Its failures are expected baseline failures and do not indicate that this implementation fails CI.
