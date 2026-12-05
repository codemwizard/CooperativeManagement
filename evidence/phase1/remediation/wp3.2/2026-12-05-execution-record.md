# WP3.2 and WP3.3 exact-candidate completion record

**Date:** 2026-12-05
**Implementation candidate:** `c15cb59eaa14e5cac3450496a8156885df36f8ec`
**Branch:** `codex/phase1-remaining-work`

## Findings and correction

The existing identifier, blind-index, and minimum consent-persistence implementations were present. Revalidation found that the WP3.2 live Cucumber profile selected only PRV-003/004, so the real member consent-gated add/withdraw scenarios PRV-001/002 were not covered by that live profile. Both WP3.1 and WP3.2 profiles also imported the shared `auth-steps.ts` definition for the same cooperative background step defined by the live privacy steps. The first WP3.2 run therefore failed with two ambiguous scenarios; its retained output is `evidence/phase1/remediation/wp3.2/candidates/7ada4cafd0bdd47a979b78ffdcf1a43e9cec67d7/runs/20261205T101512072Z/live-bdd/stdout.log`.

The fix in candidate `c15cb59` removes that redundant shared step import from both live profiles, keeps the WP3.2 background step on the actual live API fixture, and selects all four mapped WP3.2 scenarios. The focused profile regression passes 6/6. On the clean exact candidate, WP3.2 live BDD passes 4 scenarios / 31 steps with zero skips; the affected WP3.1 profile passes its mapped live scenario (1 scenario / 7 steps). Candidate-bound reports and execution summaries are retained under `evidence/phase1/remediation/wp3.1/candidates/c15cb59eaa14e5cac3450496a8156885df36f8ec/` and `evidence/phase1/remediation/wp3.2/candidates/c15cb59eaa14e5cac3450496a8156885df36f8ec/`.

## Acceptance run

WP3.2's exact-candidate domain suite passed 243 tests with 1 existing skip; isolated PostgreSQL passed 18 files / 98 tests; the API package passed 49 tests with 3 environment-dependent skips. The four mapped WP3.2 BDD scenarios and focused runner regression passed with no skips. Typecheck, architecture (215 modules / 518 dependencies), traceability, Phase 1 contracts (113 tests), and the WP1.6 direct/transitive predecessor verifier (28 task records) passed. Logs are linked from `evidence/phase1/wp3.2/task-evidence.json`.

WP3.3 required no additional product-code change: its mapped minimum consent persistence already existed. On the same candidate, the consent domain tests passed 3/3, repository integration passed 1/1, and authenticated API plus PostgreSQL integration passed 2/2. Full DB/API and shared gate results are also linked in `evidence/phase1/wp3.3/task-evidence.json`. No general consent portal, new legal rules, retention scheduler, or unmapped persistence was added.

## Closure boundary

REM-WP3.2 and REM-WP3.3 are gate-passed on candidate `c15cb59eaa14e5cac3450496a8156885df36f8ec`. Independent Phase 1 review remains WP8 after the integrated WP7.2 gate. This record does not claim Phase 1 closure, production key custody, or real-data readiness.
