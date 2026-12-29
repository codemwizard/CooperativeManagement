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

An accepted development exit remains a valid historical decision for the candidate it names. A later owner-authorized follow-on does not edit or revoke that record. It creates a separately reviewable re-entry cycle for the same WP, using a new candidate and new evidence.

1. **Record authorization and order.** The Product Owner or delegated authority records the reason, exact carry-forward IDs, primary scenario ownership, sequence position, successor impact, and whether re-entry blocks the next WP. Link the decision from the active carry-forward register. Do not infer authorization from a carry-forward entry alone.
2. **Define the bounded re-entry scope.** Reconcile exact PRS/SDD requirements, AT/NATs, WP card, affected consumers, data/API/security boundaries, positive and negative acceptance cases, interim restrictions, regression set, and named architecture/QA reviewers. Mark unresolved design decisions explicitly; do not implement an unreviewed contract.
3. **Freeze start evidence.** Prepare the re-entry scope reconciliation, gate manifest, expected-red evidence, step-definition mapping, and all applicable start-gate inputs. The worktree must be clean at the exact feature-branch candidate before the start gate. A skipped-step dry-run is mapping evidence, not behavior evidence.
4. **Implement one re-entered WP at a time.** Preserve earlier signed manifests/reviews/decisions. Run the WP-selected hosted gate and required predecessor/successor regressions against the exact new candidate. Record any blocked or skipped checks without converting them to passes.
5. **Review and decide exit.** Obtain independent review of the exact candidate and durable artifacts, then record the owner's new exit disposition. Update current status and successor handoff only after that decision. If rejected or incomplete, keep the WP open and the dependent successor blocked.
6. **Return to serial execution.** Start the next WP only after the re-entry exit is accepted and that next WP's own start gate passes. If integrated acceptance is affected, preserve primary ownership and reopen the parent acceptance only through its controlled process.

Owner authorization to re-enter is authorization to run this process. It does not pre-approve a technical design, test result, independent review, exception, pilot, or release.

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
