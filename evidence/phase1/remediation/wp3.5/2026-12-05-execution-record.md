# WP3.5 exact-candidate closure record

**Implementation checkpoint:** `97773d99a31dd58247a2d6b5a2ee7dda79458be4` (`feat(wp3.5): enforce residency startup policy`)
**Acceptance candidate:** `c15cb59eaa14e5cac3450496a8156885df36f8ec`
**Branch:** `codex/phase1-remaining-work`

## Reconcile the earlier status statements

WP3.5 implementation is already committed at `97773d9`, and that commit is an ancestor of both the current branch and acceptance candidate. Therefore WP3.5 does not need to be implemented again. The November 26 `WORKING-RESULTS.md` correctly recorded that the task was not yet formally accepted at that time; its later statement that the latest refinements were uncommitted is a historical snapshot, not the current worktree state. The current branch contains the reusable test commands and implementation, and the current worktree has no uncommitted WP3.5 changes.

What was missing was a canonical task-evidence record and current-candidate acceptance for the focused WP3.5 startup and BDD paths. These were rerun on clean exact candidate `c15cb59`; both pass. No WP3.5 product implementation was repeated or changed for this closure.

## Acceptance results

- Startup integration: **9 tests passed, 0 skipped**. Rejected configurations fail before database pool creation or listener bind.
- Live BDD-PRV-010: **1 scenario, 5 steps passed** through the actual API startup entry point.
- Current-candidate full regression: domain **243 passed / 1 skipped**; isolated DB **18 files / 98 passed**; API **49 passed / 3 environment-dependent skips**; typecheck, architecture, traceability, Phase 1 contracts and WP3.5 dependency checks passed.
- Direct WP3.5 predecessors WP0.11, WP3.2 and WP3.4 are gate-passed, and each predecessor commit is an ancestor of the acceptance candidate.

Raw focused outputs are in `evidence/phase1/remediation/wp3.5/candidates/c15cb59eaa14e5cac3450496a8156885df36f8ec/`. Shared exact-candidate regression logs are linked from `evidence/phase1/wp3.5/task-evidence.json`.

## Closure and next task

REM-WP3.5 is **gate-passed** on `c15cb59eaa14e5cac3450496a8156885df36f8ec`; its canonical record is `evidence/phase1/wp3.5/task-evidence.json`. WP4.1 is now the next task. Its graph predecessors WP0.3 and WP0.5 are gate-passed ancestors of this candidate. WP4.1 remains unstarted: follow its checklist to implement and prove the guarded purge target and inventory before WP4.2 or WP4.3.

This closes neither Phase 1 nor the production-readiness questions. Physical hosting, region/legal approval, production key custody and real-data readiness are not established by these test/dev checks.
