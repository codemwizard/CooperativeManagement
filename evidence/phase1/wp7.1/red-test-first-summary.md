# WP7.1 Red Test First Record

- Date: 2026-12-07 (Africa/Johannesburg)
- Starting candidate: `536aa21a36be23105e7687866f962f21d902b6a8`
- Command: `npx vitest run tests/tooling/phase1_scripts.test.ts --reporter=verbose`
- Result before implementation: exit code 1; 9 tests failed because `validatePhase1CommandContract` and `runRequiredCommand` were not implemented.

The failing cases covered the missing gate-contract validator API and missing subprocess runner. After that initial red run, three more behavior tests were added before the corresponding evidence checks were implemented. Their red run also exited 1 because `validateWp17CandidateVerifier` did not exist. The same suites passed after implementation; the final green output is retained in `phase1-contracts.log`.

This file records the observed test-first results and failure causes; it is a summary, not a raw Vitest transcript.
