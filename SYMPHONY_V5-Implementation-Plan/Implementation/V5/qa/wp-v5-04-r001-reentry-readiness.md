# WP-V5-04 controlled re-entry R001 readiness

**Disposition:** Owner-authorized; preparation recorded; R001 cycle is not yet opened.  
**Predecessor:** WP-V5-01 R001 is accepted. Its hosted CI evidence is run `52664040276`, commit `a9317bfc8e25cc839101f791b4306c7565cbd6b5`, with 23/23 WP-V5-01 scenarios passed. The WP-V5-01 R001 start-gate exception remains recorded as skipped/not passed.  
**Next work location:** A new WP-V5-04 feature branch worktree after the owner pushes the reviewed documentation commit. Do not use `main` or the WP-V5-01 branch for implementation.

This readiness note layers a new remediation cycle over the accepted WP-V5-04 closeout. It does not modify the original WP-V5-04 exit, review, expected-red evidence, or closeout artifacts. The historical WP-V5-04 dry-run and closeout remain evidence for their original candidates only. The active re-entry lifecycle and artifacts will be recorded under `evidence/v5/wp-v5-04/re-entry/r001/` after the new worktree is prepared.

## Re-entry scope to reconcile

The owner-authorized scope is AT-086 and AT-087, plus an explicit accepted/deferred/rejected disposition for each existing carry-forward CF-EG-01 through CF-EG-06. Existing source IDs and WP ownership remain canonical. AT-016's accepted WP-V5-04 exception under CF-EG-09 remains unchanged; WP-V5-07 retains its provider-tenant exchange assignment and WP-V5-04 retains integrated AT-016 primary acceptance ownership.

| Carry-forward | Required review and contract decision before scope freeze | Existing scenario anchors |
|---|---|---|
| CF-EG-01 claim-level assurance profile | Separate item assurance from claim/use assessment; preserve exact versions, criteria, limitations, and reassessment history. | AT-016, AT-024, AT-020, AT-040 |
| CF-EG-02 claim/evidence relationships | Define support/challenge links to exact propositions and versions; preserve derived lineage and contradictions. | AT-017, AT-018, AT-036, AT-040 |
| CF-EG-03 source independence/dependency | Define how common-origin records are prevented from counting as independent corroboration; preserve unknown dependencies as unknown. | AT-016, AT-024, AT-036 |
| CF-EG-04 sufficiency/materiality/intended use | Preserve criteria identity/version and distinguish mandatory evidence from context without inventing universal thresholds. | AT-016, AT-024, AT-039 |
| CF-EG-05 verifier governance | Keep competence scope, credential status, mandate, engagement scope, conflicts, and exact-version findings distinct. | AT-016, AT-024, AT-038 |
| CF-EG-06 contradiction and uncertainty | Preserve challenged/superseded records, findings, and residual uncertainty; correction does not itself resolve a dispute. | AT-018, AT-036, AT-037, AT-039 |

These are review prompts, not approved implementation contracts. Before product changes, Architecture and QA must record each item’s disposition, exact requirement/AT/NAT links, boundary behavior, evidence oracle, reviewer, and any unresolved decision or interim restriction. Any new or materially expanded acceptance assertion requires the canonical inventory and QA governance update before it can count toward acceptance. AT-086/087 are currently absent from the active inventory; the scope reconciliation must resolve their canonical mapping before test implementation or acceptance claims.

## Required R001 cycle sequence

1. Create a new WP-V5-04 feature branch worktree from the pushed, reviewed baseline. Verify branch, base SHA, clean worktree, bootstrap hashes, and current WP status. Do not work on `main`.
2. Record cycle authorization and prior accepted exit in `evidence/v5/wp-v5-04/re-entry/r001/authorization.md`. Create the cycle manifest using the controlled re-entry process; pin scope, candidate paths, prior exit SHA, reviewer roles, regression commands, and preserved untracked paths. Do not alter the old WP-V5-04 exit manifest or decision.
3. Reconcile AT-086/087 ownership and all six carry-forwards. Produce candidate-bound scope and reviewer records; preserve the CF-EG-09 exception and WP-V5-07 boundary.
4. Implement only after the scope review is recorded. Add or adjust behavior tests at the API/PostgreSQL boundary and Cucumber acceptance bindings. Preserve existing tests and their runner wiring. Cover positive and negative behavior, tenant/version/action authority, retry/idempotency, immutability, provenance, uncertainty, and regression consumers as scoped.
5. Freeze a test-only candidate and run the declared expected-red check. Record exact intended behavior failure, hashes, artifacts, and pointer. Pass `verify:v5:reentry-start` for R001 before product behavior changes. A mapping dry-run is not expected-red or acceptance evidence.
6. Implement the approved scope and run focused tests, all relevant existing WP-V5-04 regressions, database/migration and process gates, and hosted CI. Account for every selected scenario and keep AT-016 separately marked as the existing approved exception unless its integrated obligation is explicitly in scope and completed.
7. Freeze the green candidate, publish/retrieve and hash-verify durable review evidence, obtain independent Architecture/QA review of that exact SHA, then record the owner exit decision. Update active statuses only after the exit decision. Preserve all original WP-V5-04 closeout records.
8. Keep WP-V5-05 held until WP-V5-04 R001 is accepted; then perform WP-V5-05 scope reconciliation and its own start gate.

## Current readiness boundary

No WP-V5-04 remediation code, cycle manifest, expected-red claim, or start-gate pass is recorded by this note. R001 starts only in the new feature branch worktree after the owner pushes this documentation update. The existing WP-V5-04 status remains its accepted original closeout until a separate R001 cycle is formally opened and later exited under [the controlled re-entry process](../WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md).
