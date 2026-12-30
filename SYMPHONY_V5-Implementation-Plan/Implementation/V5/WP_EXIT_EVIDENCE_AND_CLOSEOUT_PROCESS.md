# V5 Work Package Exit Evidence and Closeout Process

This process applies to WP-V5-00 through WP-V5-08. It operationalizes the WP lifecycle in the Phase/WP Governance and Execution Model and the candidate evidence and independent review controls in the Process and CI Remediation Plan. It applies to development exit; legal, privacy, security, provider, QA/UAT, pilot and release approvals remain separate when the WP card says so.

## Required records

For each work package, keep these small, reviewable records under `evidence/v5/<wp-id>/`:

- `manifest/exit-evidence-manifest.json`: candidate identity, scope, evidence index, hashes, command results, environment, fixture/configuration identifiers, skips, artifact retrieval/retention details, limitations and disposition.
- `review/review-record.md`: written by the independent reviewer. It identifies the exact same full candidate SHA as the evidence manifest, reviewer and independence context, evidence inspected, commands verified, findings and closure, exceptions, limitations, and one allowed disposition: `ACCEPTED`, `ACCEPTED_WITH_APPROVED_EXCEPTIONS`, `REJECTED`, or `REVIEW_INCOMPLETE`.
- `candidate/exit-decision.md`: owner or delegated authority's exit decision, referencing the exact candidate and review record, requirement/scenario coverage, open decision IDs and their exact scope/activation limitations, and the next serial WP dependency decision.

Raw logs, reports and large/sensitive outputs stay outside the repository in the approved durable evidence store. The manifest records the immutable object identifier, SHA-256, size, retrieval/access instructions and approved retention class. A local ignored artifact or temporary CI artifact is working evidence only; it cannot substantiate acceptance unless the reviewer can retrieve it through the owner-approved durable arrangement. Never put credentials or unapproved personal/partner data in Git.

## Closeout steps

1. **Freeze the candidate.** Confirm the WP is next in sequence, record the full 40-character commit SHA, verify a clean tree, and identify the controlled BRD/PRS/SDD and process baseline. Do not combine evidence from different candidate SHAs.
2. **Reconcile scope.** Compare the WP card, requirement/AT/NAT IDs, acceptance inventory, feature/step map and gate manifest. Account for every mandatory scenario as passed, failed, blocked or explicitly approved exception. Record fixture and test-service versions.
3. **Run the candidate gate.** Execute the exact WP-selected hosted gate and required non-BDD checks on that SHA. Preserve raw output and structured reports, exact commands, exit codes, versions, environment/profile, test counts and skip reasons. Include migrations and the relevant API, database, tenant/security, browser and regression boundaries claimed by the card.
4. **Index and verify artifacts.** Put retrievable artifact identifiers and SHA-256/size values in `manifest/exit-evidence-manifest.json`. Re-fetch the evidence with reviewer access and verify hashes. Run the repository evidence format/size validator. A summary without the underlying retrievable report is insufficient.
5. **Obtain independent review.** A reviewer who did not implement the candidate or produce the primary evidence checks out that exact SHA, directly accesses the evidence, independently reruns or verifies required checks, records findings and signs/attributes `review/review-record.md`. The implementation author must not create or amend the review disposition.
6. **Record exit decision.** The owner/delegated authority records accept, reject or return-for-correction in `candidate/exit-decision.md`. `ACCEPTED` requires all card criteria, durable evidence, complete scenario accounting, and an accepted exact-candidate independent review. List each affected open canonical decision and the exact behaviour or activation limitation.
7. **Update source status and handoff.** Update the WP card, closeout summary, implementation status and traceability/inventory only after the decision is recorded. The next WP may start only after this accepted predecessor decision and its own start gate. WP exit does not imply Phase 2 integrated release acceptance.

## Candidate/evidence commit order

The implementation candidate is frozen before its green evidence is collected. Evidence records may be committed afterward only as documentation/evidence changes that do not alter the reviewed implementation tree; they must continue to name the frozen candidate SHA. Any implementation, test, fixture, manifest or configuration change that can affect a gate creates a new candidate and requires rerunning that gate and repeating review for the new SHA. Do not create a self-referential candidate SHA inside its own commit.

The closeout summary may report a hosted CI pass only with the workflow/run identifier, exact head SHA, conclusion and durable artifact pointer recorded in the evidence manifest. An owner-reported pass without those fields is provisional evidence and must be labeled as such. Never push a branch as part of documentation or evidence generation without explicit authorization.

## Controlled re-entry after an accepted exit

An accepted development exit remains a valid historical decision for the candidate it names. Re-entry adds a remediation cycle on top of that exit; it never changes the historical decision to `REJECTED`, deletes its manifest, or replaces its review. A WP may therefore have a historical accepted exit and a current `REOPENED_FOR_REMEDIATION (Rnnn)` lifecycle at the same time.

### Re-entry cycle identity and records

Assign a monotonically increasing cycle ID per WP: `R001`, `R002`, and so on. Do not reuse a cycle ID after rejection or interruption. Keep source records in the existing WP directory and add the cycle below it:

```text
evidence/v5/<wp-id>/re-entry/<rnnn>/
  authorization.md
  scope-reconciliation.json
  manifest/exit-evidence-manifest.json
  review/review-record.md
  candidate/exit-decision.md
```

The test-only expected-red and remediation acceptance artifacts use cycle-specific namespaces:

```text
artifacts/v5/<wp-id>/re-entry/<rnnn>/expected-red/
artifacts/v5/<wp-id>/re-entry/<rnnn>/acceptance/
evidence/v5/<wp-id>/re-entry/<rnnn>/expected-red/
```

The original `evidence/v5/<wp-id>/manifest/`, `review/`, `candidate/`, hosted fixtures, and accepted expected-red objects remain untouched. The cycle's `authorization.md` records its owner-authorized re-entry, prior exit candidate/disposition and any approved-exception IDs, canonical carry-forward IDs, selected scenarios, order, successor hold, reviewer roles, and the hash of the prior WP start manifest. Existing exceptions remain separately accounted for unless the owner explicitly includes them in the new scope. The active WP card/status may say `REOPENED_FOR_REMEDIATION (Rnnn)` while the prior exit stays accepted.

### Required state sequence

```text
AUTHORIZED -> SCOPE_RECONCILED -> READY_FOR_EXPECTED_RED
           -> EXPECTED_RED_ACCEPTED -> IMPLEMENTING -> CANDIDATE_FROZEN
           -> REVIEW_IN_PROGRESS -> ACCEPTED | ACCEPTED_WITH_APPROVED_EXCEPTIONS | REJECTED
```

Each transition is recorded in the cycle record. A failed or incomplete check returns the cycle to remediation with a new candidate; it never edits the old exit. A rejected cycle remains preserved and a later attempt gets the next `Rnnn`. A successor WP stays held until the cycle reaches an accepted exit and the successor's own start gate passes.

### Entry and scope gate

1. Record owner authorization in the cycle and link it from the active carry-forward register. Authorization identifies why the closed WP must reopen, the affected contracts and consumers, sequence order, and successor impact.
2. Prepare `scope-reconciliation.json` with the exact existing PRS/SDD requirement IDs, AT/NAT IDs, QA card ownership, affected API/database/event/UI boundaries, positive and negative behavior, test fixtures, interim limits, regression commands, and architecture/QA reviewers. Preserve primary ownership; an integrated parent scenario stays pending until all WP slices pass together.
3. Add or revise the normative Cucumber scenarios and step bindings. Add scenarios to the acceptance inventory as `NOT_IMPLEMENTED` and `EXECUTABLE` only when their bindings exist. Update the feature map, implementation-status map, WP card, WP scope verifier, and active WP manifest in the same scoped change. Set the current WP lifecycle to re-entry/in-progress while preserving the old exit and old manifest hash in the cycle record.
4. Create `tools/ci/re-entry-manifests/<wp-id>-<rnnn>.json`. It names the prior exit, owner authorization, exact base SHA, candidate-path allowlist, preserved user-owned untracked paths, inventory, full cycle scenario IDs, one expected-red scenario/signature, branch pattern, regression scripts, and the required unique artifact/evidence namespaces. Never use the prior WP manifest's expected-red namespace for a re-entry.
5. Run `npm run verify:v5:reentry-manifest -- <manifest>` and the owning WP scope, inventory, Cucumber step-definition, CI-manifest, and runner-wiring checks. Run Cucumber `--dry-run` through the repository V5 runner and require zero undefined steps; skipped steps at this stage are mapping evidence only.

### Test-first implementation gate

1. Freeze a test-only candidate: only paths listed in `candidate_paths` may participate in its working-tree digest. Any user-owned untracked paths are explicitly listed in `preserved_untracked_paths` and excluded from the digest; unexpected changes fail closed. Do not stage, hash, or upload unrelated user data.
2. Run `npm run run:v5:reentry-expected-red -- <wp-id> --reentry-manifest <manifest>`. The runner must execute exactly the selected Cucumber behavior scenario and accept exactly one declared behavior assertion failure. Undefined, skipped, infrastructure, database connection, or unrelated failures are not red evidence.
3. The finalizer uploads and reads back the sanitized report, result, summary, and pointer under that cycle's evidence namespace. The manifest records their SHA-256 values, base SHA and test-only candidate digest. `npm run verify:v5:reentry-start -- <manifest>` verifies the owner authorization, branch, exact pointer/report hashes, store retrieval, test scope, and listed predecessor regressions before implementation.
4. Implement the remediation only after that gate passes. Keep all DB checks on explicit isolated test roles. For this repository, migration, app, and admin test URLs in `.env.local` target `symphony_phase1_test`; `.env` `DATABASE_URL` is the local runtime database and is not an integration-test fallback. A destructive or migration test must use the repository's isolated test-database harness.

### Behavior, regression, and closeout gate

1. Run the full cycle scenario set with `npm run test:v5:reentry-bdd -- <manifest>`. Every selected Cucumber scenario must pass with zero skipped steps. Keep the normal V5 runner and JSON report validation; do not introduce a second acceptance vocabulary or count a dry-run as behavior.
2. Run the cycle's listed tests plus the existing WP's complete primary Cucumber suite and non-BDD checks. Add affected consumer tests in dependency order. For database/API changes include typecheck, unit tests, migration replay from clean and supported upgrade baselines, PostgreSQL integration tests using app/admin/migration roles, RLS/tenant negatives, idempotency, append-only history, and API route tests. Run browser/accessibility tests when the re-entry touches UI. Run shared Phase 0/Phase 1 regression and the relevant successor contract checks. Inventory every pass, fail, blocked check, skip, command, environment, and version in the cycle manifest.
3. Freeze the exact green candidate and populate the cycle's `manifest/exit-evidence-manifest.json`. Durable evidence must be retrievable by the reviewer and hash-verified. Record the diff against the prior accepted candidate and show that only authorized scope changed.
4. An independent reviewer checks out that exact candidate, re-runs or verifies the full WP and cycle test set, reviews the old-exit preservation and scope, and writes the new cycle review. The implementation author cannot complete this review.
5. The owner records the cycle's exit decision in `candidate/exit-decision.md`. Only after that decision update the active WP status, carry-forward disposition, inventory and downstream handoff. The new decision supplements the old one; the closeout summary links both.

### Tool contract and legacy compatibility

The ordinary WP commands continue using `tools/ci/gate-manifests/v5-wp-<nn>.json` and the existing `.../<wp-id>/expected-red/` locations. Re-entry commands require an explicit cycle manifest and use only `.../<wp-id>/re-entry/<rnnn>/...`. The re-entry validator rejects a wrong-WP scenario, duplicate scenario IDs, a changed prior-exit reference, missing test bindings, non-unique evidence namespaces, unlisted worktree changes, and an expected-red pointer that points into the historical namespace. No implicit “current cycle” default is permitted.

Owner authorization allows this procedure to run. It does not pre-approve a technical design, test result, exception, independent review, pilot, or release.

## Completion checklist

- [ ] WP card exit criteria all demonstrated.
- [ ] Exact clean candidate SHA and source specification/process versions recorded.
- [ ] Mandatory scenario and non-BDD results account for all required IDs and skips.
- [ ] Raw/structured evidence is sanitized, durable, reviewer-accessible and hash-verified.
- [ ] Hosted workflow run and retained evidence pointer recorded where hosted CI is required.
- [ ] Independent review is attributed to a separate reviewer and matches the exact candidate SHA.
- [ ] Owner/delegated exit decision and open decision limitations recorded.
- [ ] WP card, closeout, status, traceability and successor handoff agree.
- [ ] Evidence format/size/consistency checks pass.

If any item is missing, report development implementation progress separately from the formal WP exit; do not mark the evidence process complete or silently waive the missing control. State the missing artifact, why it is unavailable, who or what can supply it, and whether the next WP dependency is blocked.
