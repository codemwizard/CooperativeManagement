# V5 Implementation Process and CI Remediation Plan

**Document ID:** SYMPHONY-V5-PROC-CI-001
**Version:** 1.5 DRAFT
**Date:** 15 December 2026
**Status:** Proposed execution plan; no CI or application implementation is claimed by this document.
**Authority:** V5 BRD/PRS/SDD v2.0 draft, implementation sequence, WP cards, owner implementation authorization, Phase 1 TDD/evidence process, and `Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md` (governance authority for Phase/WP hierarchy and deferred-decision tracking).

## 1. Purpose and decision

This plan preserves or exceeds the Phase 1 implementation and verification bar while correcting the workflow that caused a V5 Phase 2 branch to run the historical Phase 1 exact-candidate closure check.

The CI failure is a routing defect, not evidence that `README.md` or the V5 plan is unsafe. The current workflow starts on `codex/**` branches and unconditionally defines Phase 1 jobs. The integrated Phase 1 runner then reads the WP1.7 candidate from `evidence/phase1/wp1.7/task-evidence.json` and passes that historical SHA to `verify:wp1.7`; it does not use `PHASE1_CANDIDATE_SHA` as the WP1.7 closure candidate. The verifier intentionally rejects every post-candidate path outside its narrow Phase 1 evidence allow-list. A V5 branch therefore reaches a valid Phase 1 freeze check by mistake.

**Decision:** keep the exact-candidate freeze for Phase 1 closure work. Route phase-specific closure gates only to branches and pull requests classified for that phase. Run a separate, explicit Phase 1 functional regression gate on later-phase branches, without running historical Phase 1 closure verifiers. Do not revert V5 work to satisfy a misrouted Phase 1 job.

### 1.1 Role in the V5 document hierarchy

This is the execution-governance document: it defines how work is tested, evidenced, routed through CI and reviewed. It does not replace the BRD/PRS/SDD, change V5 behavior, or reorder `IMPLEMENTATION_SEQUENCE.md` and WP-V5-00 through WP-V5-08. The specification remains authoritative for product behavior; this process governs implementation and proof. The owner authorization governs whether development may start; it does not silently approve the specification or authorize release.

This document is a draft until the project owner adopts it. Once adopted, the V5 README, sequence, template and WP cards must reference it as mandatory execution governance. Do not treat this plan's existence as proof that those documents or CI have already been updated.

The governance model is complementary and takes precedence on programme Phase/WP hierarchy, decision authority, canonical decision identifiers, escalation and Phase 2 exit disposition. This plan operationalizes those controls in TDD, CI routing and evidence. If a process rule conflicts with the governance model or controlled product authority, stop and reconcile it through change control; do not resolve the conflict by silently changing a test or CI route.

## 2. Governing principles

1. **Behavior contract before implementation.** Requirements map to executable behavior scenarios before production changes begin.
2. **Red before green.** For each behavior slice, add or enable its test first, execute it against the pre-change implementation, retain the failing output, then implement the smallest change and demonstrate the same test passing.
3. **Regressions stay visible.** Every discovered defect receives a regression test at the layer that exposed it. Do not weaken, skip, or replace an acceptance test to get a green result; change the specification first through its controlled decision process when behavior itself must change.
4. **Test the claimed path.** Unit tests do not substitute for PostgreSQL, restricted-role/RLS, API, BDD, browser, offline, or production-bundle evidence where the requirement claims those paths.
5. **Candidate-bound acceptance.** Record the full commit SHA, clean worktree, tool/service versions, exact command, exit code, raw output, test counts and skip reasons. Evidence from a different SHA is historical and cannot stand in for the candidate under review.
6. **No hidden skips.** Mandatory scenario inventories must reconcile to executed pass/fail/blocked results. `@wip`, filtered, missing, or unexpectedly skipped mandatory cases fail the gate.
7. **Independent closure review.** The final candidate receives a review from a separate clean context/reviewer with the exact candidate SHA, immutable review manifest, primary evidence, findings and disposition. The implementer cannot self-approve this review.
8. **Development and release acceptance are distinct.** Synthetic/configurable development may proceed under the owner override. Pilot/production acceptance remains blocked until required legal/policy decisions and measurable NFR targets are approved and tested.

## 3. Test-first work-package lifecycle

Apply this lifecycle to every V5 work package, WP-V5-00 through WP-V5-08.

### 3.1 Ready gate

Before code or schema changes:

- Confirm the active base commit, clean worktree, toolchain and repository baseline.
- Confirm the controlled BRD/PRS/SDD version and that no conflicting change is in flight.
- Enumerate exact requirement IDs, AT/NAT IDs, QA card, dependencies, affected modules, database roles and required test layers.
- Resolve or explicitly classify each behavior as testable, synthetic/configurable, externally blocked, or release-only blocked.
- Ensure each required scenario is executable or has an explicit test-harness implementation task. A Gherkin file alone is a contract, not execution evidence.
- Record approved exceptions and the authority for each exception. No unapproved threshold or legal interpretation is inferred.
- Reconcile the WP's decision impacts against the canonical Consolidated Decision Register and Deferred Decision and Approval Tracker. Preserve source IDs; record affected requirements/WPs, decision/implementation/activation/disposition states, accountable decision authority and coordinator, interim treatment, reversibility, risk, escalation/latest decision point, evidence needed, and implementation-verification references. The developer records and implements an approved interim treatment but does not become the decision authority.
- An exception may narrow or defer an acceptance claim only within authority; it cannot waive exact candidate identity, evidence integrity, mandatory security controls, or independent review unless the governing authority explicitly authorizes a controlled change to that requirement. Such a change must be versioned, traced and tested on a new candidate.

### 3.2 Behaviour-driven development and Cucumber

V5 shall use the repository's existing Cucumber-based BDD framework as the mandatory executable behavioral-acceptance framework, alongside the unit, integration, database, API, and browser test layers. The repository currently declares `@cucumber/cucumber` `^13.3.0` and locks version `13.3.0`; use the lockfile-controlled version unless a reviewed toolchain change is approved.

- **Gherkin behavior contracts:** express applicable business and system acceptance behaviors as `.feature` scenarios. Each mandatory scenario has a stable AT/NAT identifier where applicable, requirement tags, one owning QA card and WP, meaningful actor/preconditions/action/outcome, and positive or negative assertions.
- **Scenario trace manifest:** maintain a checked-in, machine-readable V5 inventory at `SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/v5-acceptance-inventory.json`. For every mandatory scenario, map its stable scenario ID to exactly one `primary_requirement_id`, one or more `covered_requirement_ids`, exactly one owning QA card and WP, one or more feature-file paths and step-definition paths, tags, runner profile, and implementation state. CI rejects missing primary/coverage mappings, duplicate scenario ownership, dangling paths/IDs and mandatory scenarios marked `@wip` or non-executable. A scenario may cover multiple requirements without acquiring multiple owners. Planned scenarios may be recorded as `NOT_IMPLEMENTED` during planning, but cannot count as executed acceptance until the feature and step implementation are present and pass.
- **Separate inventories:** keep Phase 1 regression features and the V5 acceptance inventory separately selectable and reportable. The existing `cucumber.cjs` Phase 1 profiles select `features/**/*.feature`; V5 planning features currently live under `Implementation/V5/qa/features/`. Create a dedicated V5 Cucumber configuration/profile and WP-specific runner for that inventory. Do not move V5 files into the Phase 1 glob or add their scenarios to the Phase 1 report. The Phase 1 closure/regression manifests and V5 WP manifests must name their own scenario IDs and report counts separately.
- **Reuse with review:** reuse the installed Cucumber package and shared world/support/hooks or step helpers only when their scope, fixture behavior, isolation and test boundary are suitable for V5. Do not reuse Phase 1 fixtures or step definitions merely because the wording matches. Extend the shared runner where sound; otherwise add V5-specific support without creating a competing BDD framework.
- **Test the required boundary:** step definitions must invoke the real boundary required by the claim: domain/application service, PostgreSQL repository and RLS role, API composition, or browser workflow. Mocks are allowed for external or irrelevant collaborators, but cannot replace the infrastructure or security boundary the acceptance claim depends on.
- **TDD integration:** applicable Cucumber scenarios participate in the red/green lifecycle. An unimplemented behavior must fail against the pre-change candidate and pass after implementation; already-working behavior uses the approved mutation/negative-control evidence instead of a fabricated red run.
- **Complementary layers:** Cucumber does not replace unit, policy, repository, migration, restricted-role/security, API, browser, accessibility, performance, recovery or other specialist tests. Quantitative NATs may use a suitable benchmark or test harness; trace its result to its NAT and acceptance evidence rather than forcing a poor fit into Gherkin.
- **WP gate and evidence:** each WP lists its required Cucumber scenario IDs, tags, V5 profile/configuration, exact command, fixtures/services, and expected counts. Retain raw output and structured Cucumber report (including passed, failed, skipped/pending/undefined counts) bound to the candidate SHA. Missing features, undefined steps, `@wip`, filtered mandatory IDs or unexplained skips fail acceptance.
- **Inventory validation:** contract checks ensure every mandatory behavior scenario is selected by exactly the intended WP/regression manifest, every selected ID exists and has executable steps, and V5 scenarios do not leak into Phase 1 profiles. The trace manifest also proves a one-to-one owner mapping from scenario to requirement, QA card and WP, and names its feature and step-definition source paths. A `.feature` file or dry-run discovery alone is not execution evidence.

WP-V5-00 establishes or verifies the shared V5 Cucumber world, fixture/service lifecycle, isolated V5 profile/configuration, evidence/report format and inventory validator if these cannot be safely reused from Phase 1. Later WPs add only their scoped feature files, steps and fixtures.

### 3.3 Red evidence

- Add or enable the behavior test before production implementation. Preserve the expected result and failure reason.
- Run the narrowest relevant tests first, then the broader existing regression for that area.
- Retain raw stdout/stderr, command line, environment/tool versions, database role/profile, candidate/base SHA and exit code under the WP evidence directory.
- Compute and record SHA-256 for the raw red-run artifact. A summary such as “test failed as expected” without raw output is insufficient.
- If a scenario cannot be made red because the behavior already exists, record the observed pass and add a mutation/negative control or another assertion proving the test detects the relevant defect. Do not manufacture a red result.

For development start-gate evidence, capture the required pre-implementation red run using the local SeaweedFS development service; a developer-local log alone is insufficient. First commit the behavior contract/test without the product behavior change; run it against the pre-change implementation and bind the run to the base SHA, test-only commit SHA, scenario ID, exact command, environment and expected failure signature. Recognize a red result only when the targeted behavior assertion fails as expected; infrastructure errors, unrelated failures or an unexpected pass do not count as red evidence. An unconditional finalizer uploads the sanitized structured evidence and hash manifest to the local candidate bucket, retrieves both with the development CI identity, and verifies integrity. The later green run is bound to the clean implementation candidate SHA. Production/UAT evidence hosting, independent reviewer credentials, backup and retention are deferred and must not block development.

#### WP implementation start gate (V5-WP-START)

`ROUTING_READY` is not permission to start product code. Before the first production behavior change for each V5 WP, its implementation-start gate must pass. This is a planned CI gate, not an activity to schedule or design during that WP's implementation. CI must reject the WP branch until all of these preconditions are verified:

1. The source branch unambiguously selects the same Phase 2 WP as the gate manifest; the WP manifest exists, validates, and names the exact mandatory behavior and non-BDD checks for that WP.
2. The source acceptance inventory and WP card agree on scenario IDs, requirement ownership, expected counts, feature paths and the test-only commit's scenario scope.
3. Test support/step definitions are executable against the real required behavior boundary while product behavior remains unchanged. Test readiness and product implementation state are separate fields; a missing step, `NOT_EXECUTED`, undefined, skipped, filtered or infrastructure failure is never accepted as red evidence.
4. The development expected-red runner executes the test-only candidate and confirms the declared behavior assertion fails with its declared signature. A passing target, unrelated failure, missing report, or unavailable local development service fails the start gate.
5. Sanitized red output and its structured result are uploaded to the local SeaweedFS candidate bucket, retrieved with the same development CI identity, and hash-verified with exact base/test-only SHAs, command, environment and expected signature recorded. Production/UAT evidence storage/access/retention decisions are deferred and do not block this development gate.

Only after `V5-WP-START` passes may the implementation commit begin. The same WP manifest then runs the green acceptance and applicable regression checks for each candidate. If the behavior already passes on the baseline, record the baseline pass and use an approved mutation/negative control instead of fabricating red. For WP-V5-00, the process branch must provide this gate and its manifest before routing a product branch to implementation; the process gate's `ROUTING_READY` result alone does not satisfy it.

### 3.4 Green and integration evidence

- Implement the smallest behavior change, run the red test again, and retain green output.
- Run relevant unit/policy/command tests, PostgreSQL repository and migration tests, restricted-role and tenant-isolation negatives, API/BDD tests, and browser tests according to the requirement's claimed behavior path.
- Run the selected V5 Cucumber WP profile and relevant Phase 1 Cucumber regression profile as separate commands/reports; reconcile each against its separate scenario inventory.
- Exercise migrations from an empty database and the relevant populated predecessor state. Verify rollback/recovery behavior where specified.
- Run the Phase 1 regression suite and all applicable V5 predecessor regressions. Investigate every failure and skip; preserve failing output until resolved.
- Run static/type/architecture/trace checks and build/package checks.

### 3.5 Candidate freeze and acceptance

- Create a clean candidate commit after implementation is complete. Record its full SHA and verify the worktree is clean.
- Run the required WP gate and aggregate gate against that exact candidate. Any source/config/spec/test change after the candidate invalidates the run and requires a new candidate and rerun. Only evidence that is explicitly allowed by the WP verifier may be added after the candidate.
- Bind logs, reports, migrations, fixtures, test results and CI run metadata to that candidate SHA. Store a manifest with hashes for the evidence set.
- Durable evidence approval is a WP acceptance dependency: before independent review and `ACCEPTED` status, the evidence location, access policy and retention period must be owner-approved, the reviewer must be able to access the canonical evidence, and that evidence must remain available through the approved review/audit period. A CI artifact that can expire before review or audit cannot be the sole proof. If the durable arrangement is not approved or usable, acceptance remains blocked; do not silently downgrade the evidence requirement.
- A gate may be marked `ACCEPTED` only after all required checks pass and all mandatory scenarios are accounted for. Preserve `IMPLEMENTED_UNVERIFIED`, `BLOCKED`, or `NOT_YET_APPROVED` where evidence/decisions are missing.
- The WP exit record lists each affected canonical decision ID and its disposition, including the exact scope/release limitation for every item still open. CI may validate tracker completeness and prohibited activation paths; it cannot convert a pending decision to `APPROVED` or supply professional approval.
- Obtain separate independent review of the exact candidate and record the reviewer's identity, context independence, inspected evidence, commands, limitations, findings and disposition.
- Approved exceptions cannot substitute for the required candidate SHA, evidence hashes, mandatory security results or independent review. Any explicitly authorized change to one of these controls requires a revised baseline and a new candidate/review; it is not a silent waiver on the existing candidate.

There are two candidate levels and they must not be conflated:

- **Work-package candidate:** the clean implementation commit for one serial WP, with its WP-specific acceptance evidence and review. It becomes a predecessor candidate only after its exit decision is accepted.
- **V5 release candidate:** a later integrated clean commit containing all required accepted WPs, cross-cutting checks and release evidence. It receives its own full regression, release acceptance and independent review. A collection of passing WP candidates does not by itself prove the integrated release candidate.

## 4. Phase-aware CI architecture

### 4.1 Branch and event classification

The workflow may start on `main`, `master`, `feature/**`, `codex/**`, and `phase*/**`; those broad triggers only start CI. They must not select a Phase 1 closure gate by themselves.

Add a tested branch classifier that consumes:

- For `push`: `github.ref_name`.
- For `pull_request`: `github.head_ref` (the source branch), never the synthetic `refs/pull/.../merge` ref or only `github.base_ref`.

Recognize a project phase marker `phaseN` (where `N` is a configured positive integer) in a valid branch such as `codex/phase1-fix-...`, `codex/phase2/wp-v5-00-tenant-foundation`, `feature/phase2/process-ci-routing`, or `phase2/wp-v5-00/tenant-foundation`. Parse the full numeric token: `phase10` is Phase 10, never Phase 1.

**Authoritative selection is the source branch name.** For pull requests, read `github.head_ref`; for pushes, read `github.ref_name`. PR labels, workflow-dispatch inputs, changed paths, commit messages and base-branch names are informational only and cannot select or override a gate. The supported Phase 2 forms are `feature/phase2/wp-v5-NN-<slug>` and `codex/phase2/wp-v5-NN-<slug>` for exactly one product WP (`NN` is `00` through `08`), or `feature/phase2/process-<slug>`, `codex/phase2/process-<slug>`, and `phase2/process/<slug>` for process-only work. Existing Phase 1 and future-phase branch forms must be explicitly listed in the classifier contract; do not broaden the grammar by substring matching.

Store the supported forms and their routing outcomes in a checked-in, versioned `tools/ci/phase-routing-manifest.json`. This manifest is the machine-readable branch grammar; it lists accepted patterns, phase, product-WP or process gate, protected-target behavior, and negative cases. The classifier consumes this manifest rather than maintaining a second undocumented grammar in workflow YAML. The Product Owner or explicitly delegated process-governance owner owns the routing policy; the CI maintainer owns implementation. Any grammar/route change requires a reviewed change to the manifest, classifier contracts and workflow together. Every PR must publish the resolved branch, phase, selected gate and manifest version in its check summary. Changes to routing, active-phase selection, gate manifests, decision coverage, tracker schema/validator, evidence policy or routing workflow require approval from designated CODEOWNERS under protected-branch rules. A JSON approval reference is audit metadata; repository review rules enforce approval. Do not enable the routing until contract tests cover every supported form and repository rules require a valid classification.

**Project phase and V5 work package are separate routing dimensions.** The current V5 authorization defines V5 as Phase 2 development containing the serial WP-V5-00 through WP-V5-08 sequence. Those nine WPs are not Phases 2 through 10. Do not infer a WP from the phase number or ordinal. A Phase 2 product branch must contain exactly one supported WP token; a process-only branch must contain the process marker and no WP token. Missing selection, multiple WP tokens, mixed process/product tokens, malformed or unsupported tokens, or inconsistent phase/WP combinations fail the classifier visibly before phase jobs run. They must not silently fall back to Phase 1, general maintenance, or a different WP. The PR check reports the resolved source branch, phase, selected WP/process gate and manifest version. The legacy `codex/phase2-baseline-reset` name does not conform to this routing contract; the process work is now on `codex/phase2/process-ci-routing`.

The classifier emits a structured result: event, source branch, project phase or `unscoped`, optional WP key, protected-target flag, shared-regression mode and phase-gate key. Reject malformed/ambiguous phase or WP markers instead of guessing. Branches with no phase marker run the shared regression and general CI policy; they do not inherit a historical phase closure verifier. The PR check makes the selected phase and WP visible. A repository rule requires an explicit phase/WP selection or authorized general-maintenance classification before merge.

### 4.2 CI gate matrix

| Event/source | Shared regression | Phase-specific gate | Historical exact-candidate closure verifier |
| --- | --- | --- | --- |
| `feature/phase1-*`, `codex/phase1-*`, `phase1/*` push or PR head | Required | Full Phase 1 gate | Yes, with the Phase 1 candidate/evidence lifecycle refreshed for any changed Phase 1 implementation |
| Phase 2 product-WP branch or PR head | Required, including Phase 1 behavior regressions | Selected V5 WP gate, including only that WP's V5 Cucumber inventory | No Phase 1 closure verifier |
| Phase 2 process-only branch or PR head | Required, including Phase 1 behavior regressions | Phase 2 process gate; process-contract checks only, no product-WP Cucumber acceptance | No Phase 1 closure verifier |
| Future Phase 3+ branch or PR head | Required, including retained predecessor regressions | Only the selected phase/WP gate | No historical closure verifier from another phase |
| `feature/**` / `codex/**` with no phase marker | Required | General-maintenance gate or explicit selected gate | No |
| PR targeting `main`/`master` | Required, based on PR head phase | Selected head-phase gate | Only if the PR head is Phase 1 |
| Push to `main`/`master` | Post-merge shared regression and active release verification | Based on `tools/ci/active-phase.json`, not branch-name inference | No historical Phase 1 freeze by default |

`tools/ci/active-phase.json` is the versioned source for main/master post-merge selection. Its schema contains `schema_version`, `active_project_phase`, `post_merge_gate`, `release_scope`, `required_shared_regression`, `approval_reference`, `effective_from` and a reference to the corresponding gate-manifest version. `post_merge_gate` must name an aggregate post-merge/release gate valid for the active phase; it cannot point to a historical WP exact-candidate closure verifier. The Product Owner or explicitly delegated release-governance owner approves changes; the CI maintainer implements schema validation and routing. `approval_reference` links to the enforcing protected-branch review and is audit metadata, not proof by itself. Missing, malformed, phase-inconsistent or unapproved manifest data fails visibly. EN-CI-03/04 validate it, and every main/master push summary reports the manifest version and selected gate.

Every current job and step in `ci.yml` must be classified intentionally. Initial classification:

| Current job or job component | Classification to implement |
| --- | --- |
| `phase0-gate` | Shared foundation/regression checks on all development branches, PRs, and protected-branch pushes. Keep reusable Phase 0 behavior checks; separate any future exact Phase 0 closure verifier from these checks. |
| `phase1-command-contract` | Universal CI-routing/command-contract tests after they are rewritten to validate the phase-aware manifests. They test the gate machinery; they do not execute the historical WP1.7 closure proof. |
| `phase1-integrated` | Phase 1 closure only for Phase 1 work. For later phases, use the dedicated Phase 1 regression manifest instead; do not invoke its closure verifier. |
| `db-integration` restricted-role tests | Shared regression on later phases when they validate enduring tenant/RLS contracts; any phase-specific acceptance/evidence finalizer remains conditional. |
| `legacy-e2e` and other general compatibility checks | Shared regression unless a test is explicitly obsolete by an approved retirement decision. |
| Phase 1 evidence writing/finalization steps | Only the matching Phase 1 closure job. Never run against a later-phase candidate or rewrite historical evidence. |

Before implementation, inventory every job, step-level `if`, artifact upload and cleanup in the workflow and record its classification. A single unguarded historical Phase 1 closure invocation preserves the defect even if the integrated job is fixed.

### 4.3 Phase 0 and shared foundation checks

The current `phase0-gate` is a collection of foundation checks, not a reason to apply an unrelated historical candidate freeze. Keep repeatable Phase 0 behavior and toolchain checks in the shared regression layer for later phases. If any Phase 0 verifier proves a specific historical candidate, split that closure proof from repeatable regression and run it only when Phase 0 closure is explicitly selected. Every command in the Phase 0 aggregate must be categorized in the command manifest; do not infer that the whole job is either universal or closure-only from its name.

### 4.4 Shared Phase 1 regression gate

Create a dedicated ordered script such as `verify:phase1:regression` for later phases. It reuses Phase 1 behavioral coverage that remains meaningful—typecheck/build, architecture and trace validation, unit, migration, PostgreSQL, API/workspace, the Phase 1 Cucumber scenario inventory, a11y and E2E/legacy-floor checks—while excluding closure-only checks whose purpose is to prove a historical exact candidate. Its manifest first tests the migration runner on isolated disposable databases, then explicitly applies the checked-in migrations to the isolated regression database through `MIGRATION_TEST_DATABASE_URL`, and only then runs PostgreSQL integration suites. The schema installation is a distinct command because migration-runner tests prove behavior using temporary databases and do not leave the regression service schema installed. Keep the Phase 1 BDD output and the V5 Cucumber WP output in separately named manifests and reports, even if both use the repository's same locked Cucumber package.

EN-CI-03 must inventory and execute a source-level audit of every closure/predecessor verifier referenced by the workflow, gate scripts, package scripts and dependency manifests before finalizing either Phase 1 manifest. The initial audit set includes `verify:wp1.7`, `verify:wp1.6`, `verify:wp6.1`, `verify:wp5.2`, `verify:wp5.3` and `verify:phase1:predecessors`. Current source inspection shows `verify:wp1.6` and `verify:wp6.1` enforce exact candidate ancestry and post-candidate path allow-lists; `verify:wp5.2` and `verify:wp5.3` enforce exact candidates and predecessor/evidence scope; and `verify:phase1:predecessors` validates historical candidate ancestry and retained final proofs. Classify each as closure-only unless the audit demonstrates a separable, repeatable regression command. None belongs in `phase1:regression` merely because it appears in `run_phase1_gate.mjs`; list the final disposition and evidence in the reviewed manifest. `verify:phase1:predecessors` may not be described as product regression coverage.

Do not define this by deleting commands ad hoc from `verify:phase1`. Maintain two explicit reviewed command manifests:

- `phase1:closure`: Phase 1 behavior regression plus Phase 1 candidate/predecessor/evidence closure checks.
- `phase1:regression`: the Phase 1 behavior and compatibility suite for all later phases, with no historical candidate scope freeze.

Store ordered gate manifests as checked-in, versioned JSON under `tools/ci/gate-manifests/`, one manifest per gate (`phase0-shared`, `phase1-regression`, `phase1-closure`, each V5 product WP, `phase2-process`, and later phase/release gates as introduced). Each manifest has `schema_version`, `gate_id`, `owner`, `approving_authority`, `scope`, and an ordered `commands` array. Each command entry states the exact command/arguments, purpose, scope, expected result, required environment-loading behavior, timeout where applicable, and raw/structured evidence paths plus retention class. The Product Owner or delegated process-governance owner approves the gate contract; the CI maintainer maintains the manifest and runner. Contract tests validate exact membership and order, schema, scope, environment, evidence capture, stop-on-first-failure behavior, and version. CI fails if the runner's execution differs from the checked-in manifest, a required command is missing, or a later-phase manifest invokes a historical closure verifier.

### 4.5 Phase 2 process-only gate

Define `verify:phase2:process` as the explicit gate for CI, workflow, governance-documentation and evidence-process changes that do not implement an active product WP. Its manifest is separate from every product WP manifest and must include, in documented order:

1. shared Phase 0 foundation checks;
2. Phase 1 functional regression (never Phase 1 historical closure verifiers);
3. command-manifest and phase/WP classifier contract tests, including clean failure for missing, malformed and conflicting selection;
4. workflow syntax/lint and workflow-routing condition checks;
5. process contracts for ordered commands, environment loading, failure propagation, artifact retention, branch classification and workflow routing; and
6. traceability/document consistency checks for governance references and manifest schemas. After EN-CI-05B delivers the V5 inventory and decision tracker, extend this gate with their coverage, link, lifecycle and append-only contracts.

The process gate must not run or claim acceptance for a V5 product WP, must not mark any WP candidate accepted, and must not stand in for product Cucumber acceptance. It must not invoke `verify:wp1.7` or another historical Phase 1 closure verifier. Before EN-CI-05B, the gate reports `ROUTING_READY` only; this means Phase 2 routing and Phase 1 regression are operational, not that WP-V5-00 is ready to exit. After EN-CI-05B, it additionally validates the V5 Cucumber inventory and decision tracker and may report `V5_PROCESS_READY`; that status still does not represent product scenario acceptance or WP acceptance. Once the V5 runner exists, the process gate may use an isolated synthetic/harness check of runner wiring and report validation, clearly labelled process verification rather than product behavior acceptance. Passing either stage authorizes only the applicable process change to proceed to review; it does not satisfy WP-V5-00 entry or exit criteria.

### 4.6 Protected branches

Configure GitHub rulesets for `main` and `master`: require pull requests and required CI checks, prohibit force-push/deletion, and disallow routine bypass. Any emergency bypass must be narrowly assigned, logged, reviewed and followed by a recorded incident/change event; document platform-level administrator powers that cannot be technically removed. CI still runs on every push to those refs, including merge results, as post-merge verification. Do not make a job fail merely because a `push` event refers to `main`; GitHub emits that event for normal PR merges as well as direct pushes. Rulesets, not a brittle commit-message heuristic, enforce that changes arrive through review. EN-CI must test the configured ruleset and bypass list, not merely the YAML: demonstrate that force-push/deletion is rejected, required checks are enforced, routine bypass is unavailable, and emergency/break-glass use is auditable. Test fixture changes to accepted decision/review records and verify the append-only contract rejects edits, deletion, reordering and replacement while accepting a valid appended correction.

## 5. Correct handling of the reported CI error

The failed candidate `6a637ba7964b8a50daf4938f53473e6151bcbd86` was a Phase 1 WP1.7 candidate. On `codex/phase2-baseline-reset`, CI nevertheless launched `verify:phase1`; `run_phase1_gate.mjs` read that old WP1.7 SHA from task evidence, and `verify_wp1_7_closure.mjs` rejected `README.md` because it was outside the permitted post-candidate Phase 1 evidence set. The exact-candidate verifier is behaving as designed for a Phase 1 closure run. The error is that the Phase 2 branch selected that run.

**Do not revert the V5 baseline or broaden the WP1.7 allow-list to include arbitrary source/document paths.** Either action hides the routing defect or weakens the candidate proof. The working fix is to implement the classifier and job routing above, with the Phase 1 behavior-only regression gate on Phase 2+ branches. The V5 plan/README then remains intact, Phase 1 runtime regressions continue to be caught, and Phase 1 closure SHA verification runs only when the branch/PR is actually doing Phase 1 closure work.

If a genuine Phase 1 code defect is discovered while Phase 2 is active, fix it on the active Phase 2 branch with a failing regression test first. Run the Phase 1 regression suite and the selected Phase 2/WP gate. The old WP1.7 closure verifier does not run on that branch, and the old Phase 1 candidate evidence remains historical. If the owner explicitly reopens Phase 1 closure, make a Phase 1 branch, establish a new clean exact candidate, refresh the Phase 1 evidence and hosted gate, and obtain a new independent review as required. Do not silently rewrite the old candidate evidence.

## 6. CI implementation work sequence

The following are **Phase 2 process-enablement work items**, not product work packages and not members of the nine-WP V5 sequence. Do not label them `WP-CI`; use `EN-CI` to avoid implying product-WP acceptance:

1. **EN-CI-00 — Adopt and integrate process governance:** obtain owner adoption before treating this plan as mandatory. Add links/references from the V5 README, sequence, WP template, and each WP card without duplicating the full lifecycle. Reconcile authorization, specification control, and release approval in the template and WP entry criteria. For development, use the installed local SeaweedFS service and synthetic evidence; do not wait for production/UAT location, access, backup or retention decisions.
2. **EN-CI-01 — Characterization and red tests:** add unit tests for phase/WP parsing and event context, plus workflow contract tests that demonstrate the current misrouting and expected Phase 1, Phase 2, PR-head, protected-ref and unscoped behavior.
3. **EN-CI-02 — Classifier:** implement a pure, deterministic classifier with tests for every supported branch grammar, full phase numbers, V5 WP tokens, missing/conflicting selections, PR `head_ref`, push `ref_name`, process-only branches and protected refs.
4. **EN-CI-03 — Gate manifests and closure audit:** define and validate the versioned `phase-routing-manifest.json`, `active-phase.json` and gate manifests; audit all current exact-candidate/predecessor scripts and classify each in the Phase 1 closure or regression manifest. Preserve environment loading, failure propagation, log capture and skip accounting.
5. **EN-CI-04 — Workflow routing:** add a classifier job and conditional dependencies for every job and step; ensure Phase 1-only exact verifiers are not launched for later phase heads and main/master use the approved active-phase manifest. Add/verify `CODEOWNERS` coverage for policy manifests and protected branch rules that require those owners' review and required status checks.
6. **EN-CI-05A — Routing/process foundation:** implement the Phase 1 regression and Phase 2 process gate at `ROUTING_READY`, including the manifests, workflow contracts and PR classification summary. The process work is on `codex/phase2/process-ci-routing`, separate from WP-V5-00. Its completion condition is a hosted run that routes the process branch correctly, passes Phase 1 regression, and does not invoke Phase 1 historical closure verifiers.
7. **EN-CI-05B — V5 acceptance/evidence controls:** update the sequence and WP template; reference the adopted process in WP-V5-00 through WP-V5-08; create and validate the scenario trace manifest from §3.2; create the separate V5 Cucumber config/profile, WP-specific runner and structured report; create/populate the decision tracker and coverage manifest; implement the already owner-approved evidence location/access/retention policy; set repository size/sanitization rules; and implement tracker, evidence and independent-review controls. This completes `V5_PROCESS_READY` and is required before WP-V5-00 exit/acceptance, but does not block EN-CI-05A routing readiness.
8. **EN-CI-06 — Local verification:** run classifier/routing contract tests, workflow lint, all command-manifest contract tests, Phase 0 shared checks, Phase 1 regression, and the available Phase 2 process-gate stage; simulate push, PR, protected-ref and malformed-selection events. Retain output and bind it to the tested commit. Local work cannot establish live GitHub ruleset enforcement.
9. **EN-CI-07 — Hosted/admin acceptance:** after local checks pass and the owner pushes, verify the hosted run against the exact feature commit, collect run ID and required artifacts, and obtain an explicit repository-owner/admin verification of live ruleset settings, required checks, bypass actors, force-push/deletion protection and audit visibility. Record that verification separately from local contract results, then independently review the process change. No hosted pass or ruleset approval is claimed from local output.

Passing EN-CI establishes only process-gate acceptance. It does not accept WP-V5-00 or any later product WP.

EN-CI-05B is complete only after these ordered deliverables are accepted: (a) owner-adopted tracker schema and separated state model; (b) versioned coverage manifest reconciled against every decision/approval ID in the canonical register; (c) populated structured tracker and generated Markdown view, including existing resolved decisions and PB-02, transcribed from the register rather than reconstructed from memory or reinterpreted; (d) append-only event/history and branch-protection design implemented; (e) validator and contract tests for schema, uniqueness, links, coverage, legal transitions, generated-view parity, and history enforcement, including rejected edit/delete/reorder/replacement attempts and accepted correction events; (f) WP entry/exit references and Phase 2 escalation/exit integration; and (g) approved, durable evidence storage and size/sanitization enforcement. Do not call the tracker or V5 acceptance controls operational before all of these pass and the populated tracker is retained in the candidate's canonical evidence.

Do not combine the workflow routing change with product behavior changes. Keep the TDD/process documentation commit reviewable separately from CI implementation where practical.

## 7. Required regression and routing tests

At minimum, automated tests must prove:

- `codex/phase2/process-ci-routing` selects project Phase 2, runs shared Phase 0/Phase 1 regression and the Phase 2 process gate, and never calls `verify:wp1.7` or another historical Phase 1 closure verifier.
- `codex/phase2-baseline-reset` fails visibly as an unclassified Phase 2 branch; it is not silently treated as process work or a product WP.
- V5 WP-V5-00 through WP-V5-08 remain serial packages within project Phase 2. The source branch is the sole WP/process selector; PR labels, dispatch inputs, changed paths and commit text cannot override it. Each valid source branch selects exactly one gate.
- Every branch form supported by `tools/ci/phase-routing-manifest.json` has positive and negative classifier tests; malformed and conflicting forms fail closed, and each PR summary reports the resolved manifest version and gate.
- Main/master post-merge routing reads `tools/ci/active-phase.json`; tests cover valid phase/gate matches, missing or malformed data, invalid gate references, and attempts to select a historical WP closure verifier.
- A Phase 2 CI/process-only branch selects `verify:phase2:process`, satisfies the EN-CI manifest only and never reports product-WP acceptance.
- Missing, duplicate, mixed, malformed or unsupported Phase 2 selection fails before product/process gates start; it does not select a default gate.
- Each V5 WP's applicable Cucumber scenarios execute through its dedicated V5 config/profile and have a separate structured report from Phase 1 regression. Tests prove the WP selection runs every required ID and does not accidentally load or count scenarios from the other inventory.
- The V5 scenario trace manifest maps each mandatory scenario to one primary requirement, one or more covered requirements, exactly one owning QA card and WP, its feature file(s), step-definition source(s), and runner profile; missing coverage, duplicate ownership and dangling source paths fail.
- The branch-routing grammar and every gate command list are sourced from their versioned manifests; schema, ownership metadata, version changes, rendered PR classification and exact command-to-manifest execution are contract-tested.
- `feature/phase1-fix-...` and `phase1/fix-...` select Phase 1 closure and pass the correct exact candidate to the verifier.
- `phase10/...` is not misclassified as Phase 1; phase numbers are parsed as complete tokens.
- For a pull request, the classifier uses the source/head branch even though GitHub checks out a synthetic merge ref.
- `main`/`master` PRs run the source branch's selected gate; `main`/`master` pushes run post-merge verification.
- Every currently declared Phase 1-only workflow job is guarded by the same classification output or has a documented reason to run universally.
- Shared regression includes mandatory Phase 1 behavioral tests and excludes only closure/candidate-freeze verifiers; intentionally excluded checks are listed and reviewed.
- The source audit covers `verify:wp1.7`, `verify:wp1.6`, `verify:wp6.1`, `verify:wp5.2`, `verify:wp5.3` and `verify:phase1:predecessors`, and the final manifests prove no closure-only verifier runs as shared regression.
- `ROUTING_READY` can be achieved by EN-CI-05A without the V5 product Cucumber harness or operational tracker; it cannot be reported as `V5_PROCESS_READY` or product-WP acceptance. EN-CI-05B must pass before WP-V5-00 exits.
- Failure in any required child stops later ordered commands and fails the job; logs/evidence are retained on both success and failure.
- Missing, unknown or malformed gate selection fails visibly; it cannot silently skip all phase gates.
- Every behavior feature selected as mandatory has executable step definitions, fixtures and a runnable command; a declarative `.feature` file alone cannot satisfy acceptance.
- Cucumber is the mandatory V5 BDD framework using the repository's locked package; V5 and Phase 1 have explicit, isolated scenario inventories/configurations and independently reconciled reports.
- Phase 0 foundation checks are identified command-by-command as shared regression or historical closure; later-phase branches retain the former and skip only the latter.

## 8. Acceptance criteria for this plan's implementation

The CI/process work is complete only when all of the following hold:

- A Phase 2 PR containing the V5 plan passes phase routing without invoking WP1.7's historical candidate verifier, while the Phase 1 regression suite still executes and passes.
- A Phase 1 PR still invokes the full Phase 1 exact-candidate closure process and rejects unauthorized post-candidate source changes.
- Intentional Phase 1 fixes use a refreshed candidate/evidence process; no revert or allow-list expansion is used to bypass the freeze.
- Main/master direct pushes are prevented by repository rulesets; main/master merge pushes run post-merge regression/release verification.
- Contract tests prove routing, commands/order, environment, failure propagation, output retention and scenario/skip accounting.
- Gate manifest schema/ownership/version is checked, and tests prove executed command order, purpose/scope, expected result, environment behavior and evidence-retention rule match the checked-in manifest.
- Protected-branch tests prove CODEOWNERS review is required for routing, active-phase, gate, decision-coverage, tracker, evidence-policy and workflow-control changes; the hosted/admin check separately confirms the live repository rule and bypass configuration.
- The V5 TDD requirements are explicit and enforceable: raw red evidence precedes implementation, green evidence follows it, regression tests are retained, and acceptance is tied to an exact clean candidate. The expected-red hosted job succeeds only when the targeted assertion fails as expected and its durable upload completes, including when the test command exits nonzero.
- Each WP entry and exit reconciles its decision impacts against the canonical tracker; Phase 2 completion requires every deferred/overridden decision to have a recorded disposition, accountable owner and release consequence, as specified by the governance model.
- The coverage manifest accounts for every decision/approval ID in the canonical register; each ID has exactly one tracker record. CI proves uniqueness, link/anchor validity, required fields, legal lifecycle transitions, YAML-to-Markdown parity, append-only event integrity, and the branch/ruleset protections described in §4.6.
- The decision state model separately records decision lifecycle, implementation lifecycle, activation effect and record disposition. Existing `RESOLVED` source decisions remain resolved; if implementation is outstanding they are recorded as `DECIDED_PENDING_IMPLEMENTATION`, not reopened as undecided.
- Decision tracker contracts exercise every allowed/forbidden transition (including authorized supersession before implementation), the controlled baseline-import event, duplicate/missing/orphan ID, invalid source link, stale generated view, modified/deleted/reordered history event, bad predecessor hash, correction event and closed-without-verification case. They also prove decision coordinator, authority, implementation owner and verifier are separately represented.
- The final candidate has complete local and hosted logs, evidence manifests and independent review. No hosted pass, approval or release readiness is claimed before it actually exists.
- A WP candidate and the integrated V5 release candidate have distinct SHAs, evidence manifests, exit records and review dispositions. The integrated release candidate reruns all required cross-WP regressions.
- Evidence survives CI artifact expiry: the repository retains canonical evidence or a checksummed pointer to approved durable storage, with an owner-approved retention period and access policy. This approval and reviewer access are prerequisites to accepting a WP; expiring CI artifacts alone block acceptance.
- Independent review has a retained review record and an allowed disposition; incomplete/rejected review cannot be represented as accepted by changing only a task status field.
- The review record demonstrates reviewer competence, fresh clean context, exact-candidate inspection, independent check reproduction, conflict disclosure and a separate reviewer from the implementation/evidence authors. Conflict or unavailability leaves review `REVIEW_INCOMPLETE` until a qualified alternate is assigned.
- An evidence store/retention/access approval and reviewer access check exist before candidate acceptance; tests reject evidence references that point only to expiring CI artifacts or an unavailable durable object.
- Evidence-budget tests enforce the aggregate 2 MiB/WP and 512 KiB/file limits against actual payload bytes, the UTF-8 format allowlist and binary-content checks, and rejection of raw logs/archives, disguised binaries and Git LFS pointer bypasses.
- The repository/CI rejects edits, deletions, reordering or replacement of existing decision-history and accepted review events; a correction is an appended, attributed event that references the prior event and explains the change. Ruleset tests cover routine bypass limitations and record any unavoidable administrator/emergency bypass residual.

## 9. Boundaries and unresolved decisions

- The owner override authorizes Phase 2 development; it does not approve live external disclosure, guarantee issuance, audio-provider activation, money movement or production/pilot operation.
- The six quantitative/mixed NFRs remain release-gated until accountable owners approve thresholds, workload/fixtures, environment, observation windows, exclusions and pass/fail rules.
- This plan does not declare the current V5 specification approved or its requirements implemented.
- The explicit Phase 2 selector is the source branch name as defined in §4.1; implement and contract-test this rule. Project phase-number range, general-maintenance policy, branch-protection administrators and required status-check names still require owner/repository-administrator decisions. Unknown mappings fail closed rather than defaulting to Phase 1.
- Do not adopt a one-to-one mapping of project Phases 2–10 to WP-V5-00 through WP-V5-08 without an owner-approved change to the V5 authority. Current V5 documents place all nine serial WPs under Phase 2 development.

## 10. V5 document integration and acceptance records

Keep this process document separate from the implementation sequence. The README points to it; the sequence summarizes the mandatory lifecycle; the template operationalizes it; each WP references it and lists only its own requirements/scenarios/evidence. The traceability matrix and QA features remain the source of requirement and behavior mappings. Do not copy the full governance text into nine WP cards.

### 10.1 Authorization and entry criteria

The V5 owner override authorizes development to proceed with synthetic/configurable defaults despite outstanding formal approvals. It does not mean the BRD/PRS/SDD are fully approved, and it does not authorize pilot/production activation or live external activity. Update the README and WP entry criteria to distinguish:

- **Implementation authorization:** permission to perform the defined development scope under the owner override.
- **Specification control/approval:** status of BRD/PRS/SDD decisions and unresolved changes; unresolved behavior must remain configurable or explicitly blocked rather than silently assumed.
- **Release authorization:** separate approval for pilot/production, live providers/disclosure, legal policies and measurable NFR thresholds.

An `APPROVED_FOR_IMPLEMENTATION` entry may be satisfied by the explicit owner override only for its stated development scope. It must not upgrade specification approval or release status.

### 10.2 Decision register and operational tracker

The authoritative decision artifacts have distinct responsibilities:

- [`05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md`](../../05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md) remains the canonical **index and source of decision meaning**. Its existing identifiers (`Q-*`, `OD-*`, `ADR-V5-*`, `DEC-V5-*`, `PB-*`, `DEP-*`, NFR IDs and other source IDs) remain canonical. Do not create replacement IDs or silently edit a recorded decision disposition.
- `SYMPHONY_V5-Implementation-Plan/Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.yaml` is the machine-readable **operational source of truth**. `DEFERRED_DECISION_AND_APPROVAL_TRACKER.md` is its generated, readable view and must not be edited independently. EN-CI-05B must create and populate both before a V5 WP is accepted. The tracker follows each decision through authorized outcome, implementation, verification and closure, and links to the canonical register; it does not replace it.
- `SYMPHONY_V5-Implementation-Plan/Implementation/V5/decision-tracker-coverage.json` is the versioned coverage manifest. It enumerates every in-scope canonical decision/approval ID, source file and section/anchor, ID category, and whether an operational record is required with rationale. CI compares this manifest to the canonical register and tracker, so the coverage set is explicit and changes to it are reviewable. The Product Owner or delegated process-governance owner approves coverage changes; the CI maintainer implements validation. Implementation-only `DEP-*` items are excluded unless they introduce a decision or approval requirement.

Initially populate one directly linkable tracker record for every decision/approval ID in the canonical register, including resolved decisions and `PB-02` (marked closed with its resolution reference). Continue to track newly added source IDs. `DEP-*` implementation dependencies are outside this tracker unless they introduce a decision or approval requirement. This gives every decision a stable lookup and preserves its current disposition without creating aliases. Each record must include:

| Field | Required information |
|---|---|
| Canonical source ID and register link | Existing ID and direct link to its register entry; never substitute a new tracker ID. |
| Decision/approval required | Precise question, approval or validation still needed. |
| Decision lifecycle | `OPEN`, `DEFERRED_FOR_DEVELOPMENT`, `AWAITING_SPECIALIST`, `READY_FOR_DECISION`, `DECIDED_PENDING_IMPLEMENTATION`, `DECIDED`, `REJECTED`, or `SUPERSEDED`. This records the decision's progress, not implementation or release state. |
| Implementation lifecycle | `NOT_STARTED`, `INTERIM_ACTIVE`, `IMPLEMENTED`, `VERIFICATION_PENDING`, `VERIFIED`, or `NOT_APPLICABLE`, with rationale for `NOT_APPLICABLE`. This is separate from decision lifecycle. |
| Activation effect | One or more of `NO_CURRENT_BLOCK`, `AFFECTED_FUNCTIONALITY_BLOCKED`, `CURRENT_WP_BLOCKED`, `NEXT_WP_BLOCKED`, `PILOT_BLOCKED`, `PRODUCTION_BLOCKED`, with affected scope and rationale. This is separate from decision and implementation lifecycle; use the narrowest blocked scope that prevents unsafe or invalid work while allowing unrelated development to proceed. |
| Record disposition and timestamps | `ACTIVE` or `CLOSED`, plus created/updated dates. `CLOSED` means all required decision, implementation, verification and review steps are complete; it is not a synonym for `DECIDED`. |
| Decision authority and competence | Accountable decision-making role/organization and required professional competence; identify the actual approver when assigned. The implementer is not the decision authority by default. |
| Decision coordinator | Named role/person responsible for locating the qualified authority, assembling evidence and arranging escalation/decision. May differ from decision authority and implementation owner. |
| Implementation owner and verifier | Role/person responsible for implementing the authorized outcome and a separate verifier responsible for confirming the implementation matches it. Record conflicts or approved exceptions explicitly. |
| Affected scope | Requirements, ADRs, QA/AT/NAT IDs, WPs, data/workflows, external parties and intended release scope. |
| Interim treatment | Approved configurable/synthetic/provisional treatment, disabled paths and scope limits while the decision is pending. |
| Risk and reversibility | Proceeding risk, reversibility, and expected code/schema/data/API impact when resolved. |
| Escalation and decision point | Trigger, accountable escalation recipient, and latest WP/milestone/date before resolution is required. |
| Evidence for decision | Required law/policy, partner terms, user research, measurements, threat analysis or operational evidence, with links as it becomes available. |
| Outcome record | Authorized outcome, rationale, conditions, approver identity/role, decision date and effective scope; rejected and conditional decisions are recorded too. |
| Implementation and closure evidence | Change/commit, specification/configuration/migration updates, test and evidence-manifest links, independent review, release consequence and closure date. |

Each WP card and WP entry/exit record links directly to the relevant tracker anchors and names the canonical IDs it affects. The tracker must also have an intake section for newly discovered matters whose canonical source ID has not yet been assigned; it records the originating requirement/source, discovery date, impact and decision coordinator responsible for obtaining the canonical disposition. Such an intake item is not represented as an approved decision or a new canonical identifier. It must be reconciled to an existing ID or resolved through the owner's controlled ID/change process before the affected WP exits.

For the concrete record sequence, required manifest fields, independent reviewer attribution, owner exit decision and closeout checklist, follow [WP Exit Evidence and Closeout Process](WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md).

The YAML tracker is the validated source; the Markdown view is generated from it. Each record contains an ordered event list and a current-state summary derived from its last event; validation fails if the summary differs. Every event includes a unique immutable `event_id`, the prior and new values for all four state dimensions, actor identity/role, timestamp, reason, evidence references, approval/outcome reference where applicable, and `previous_event_sha256`. Compute `event_sha256` as SHA-256 over the UTF-8 bytes of the event body's RFC 8785 JSON Canonicalization Scheme representation, omitting the `event_sha256` field; the genesis event has a null predecessor hash. Initial population uses a controlled `BASELINE_IMPORT` event, not fabricated `OPEN` transitions: it cites the exact canonical-register revision/hash and source anchors, preserves each source disposition verbatim, records the importer/approving authority and timestamp, and may initialize a record directly in its validated baseline state. Baseline import is permitted only in the initial population; subsequent changes use normal events. Events are never edited or removed. Corrections append a correction event that identifies the erroneous event and explains the correction; the erroneous event remains visible. The validator checks event schema, legal state transitions, unique canonical IDs and event IDs, event ordering and recomputed predecessor/hash-chain integrity. On pull requests, CI compares the candidate event history to the protected base and rejects edits, deletion, reordering or replacement of existing events; only valid appended events are allowed. Branch rules prevent force-push/deletion and routine bypass. Any unavoidable administrator/emergency bypass authority and its audit trail must be explicitly documented and tested as a residual platform risk; emergency use requires a separately attributed incident/change record and follow-up review.

Decision, implementation, activation and record-disposition state are independent. A canonical-register decision already marked `RESOLVED` that still requires product work is recorded as `DECIDED_PENDING_IMPLEMENTATION`; it is not reopened as an unresolved decision merely because implementation remains. When the approved outcome is implemented and verified, move the decision lifecycle to `DECIDED`, implementation lifecycle to `VERIFIED`, then close the record only when all required evidence/review is present. A resolved design decision that requires no product implementation can be `DECIDED` with implementation `NOT_APPLICABLE` and then `CLOSED`, with rationale and source/outcome reference. `REJECTED` preserves the authority's rejection and conditions; `SUPERSEDED` references the replacing canonical source ID. A decision that remains open at Phase 2 completion must have a recorded disposition, decision authority, coordinator and explicit release consequence; it cannot disappear from the tracker or roll forward without an authorized record.

Allowed decision-lifecycle transitions are: `OPEN` → `DEFERRED_FOR_DEVELOPMENT`, `AWAITING_SPECIALIST`, `READY_FOR_DECISION`, `DECIDED_PENDING_IMPLEMENTATION`, `DECIDED`, `REJECTED` or `SUPERSEDED`; `DEFERRED_FOR_DEVELOPMENT` → `AWAITING_SPECIALIST`, `READY_FOR_DECISION`, either decided state, `REJECTED` or `SUPERSEDED`; `AWAITING_SPECIALIST` → `DEFERRED_FOR_DEVELOPMENT`, `READY_FOR_DECISION`, either decided state, `REJECTED` or `SUPERSEDED`; `READY_FOR_DECISION` → either decided state, `REJECTED` or `SUPERSEDED`; `DECIDED_PENDING_IMPLEMENTATION` → `DECIDED` only after implementation is `VERIFIED` or an authorized rationale establishes `NOT_APPLICABLE`, or → `SUPERSEDED` only when a new authorized source decision is recorded and referenced; `DECIDED`, `REJECTED` and `SUPERSEDED` are terminal except that a new authorized source decision may supersede them. Implementation transitions are `NOT_STARTED` → `INTERIM_ACTIVE`, `IMPLEMENTED` or justified `NOT_APPLICABLE`; `INTERIM_ACTIVE` → `IMPLEMENTED`, `VERIFICATION_PENDING` or justified `NOT_APPLICABLE`; `IMPLEMENTED` → `VERIFICATION_PENDING`; `VERIFICATION_PENDING` → `VERIFIED` or back to `IMPLEMENTED` after a failed verification is recorded. Activation effect may change only through an attributed event with rationale and approval/evidence links as applicable. The validator rejects all other transitions and rejects `CLOSED` unless lifecycle is `DECIDED`, `REJECTED` or `SUPERSEDED` and implementation is `VERIFIED` or justified `NOT_APPLICABLE`.

The process gate validates that the coverage manifest exactly accounts for every decision/approval ID in the canonical register; each in-scope ID has exactly one directly addressable YAML record; the generated Markdown view matches the YAML; every WP reference resolves; required fields and state transitions are valid; and prior event history is unchanged. It checks completeness and integrity only; it does not grant professional approval. The governance model's escalation and Phase 2 exit review remain controlling.

### 10.3 Evidence structure and retention

**Proposed evidence budget, pending Product Owner approval:** Git should contain readable summaries and traceable metadata, while raw test output and large artifacts live in the approved durable store. The former **50 KiB per-WP** suggestion was not calculated from repository evidence and is withdrawn as too restrictive. A static sample of tracked Phase 1 evidence in this checkout (`git ls-files evidence/phase1/**`) found 1,604 files totaling 21,033,389 bytes (20.06 MiB). The largest per-WP set of committed `.json`/`.md`/`.yml`/`.yaml` evidence was WP1.6 at 1,181,346 bytes (about 1.13 MiB, across repeated candidate records); the largest single structured file was 90,800 bytes (88.7 KiB), and one Cucumber report was about 46 KiB. A 50 KiB total would be smaller than that individual structured file and leave almost no room for a report plus its manifest. The same Phase 1 sample contained 9.15 MiB of `.log` files and 6.67 MiB of `.zip` files, which dominate storage and should remain out of Git for V5.

Set a **2 MiB aggregate limit per WP evidence directory** and a **512 KiB maximum for any one committed evidence file**. The aggregate is the sum of actual payload bytes for every Git-tracked evidence file below `evidence/v5/wp-v5-NN/`, including manifests, structured summaries, review records and external-artifact pointers. These thresholds give roughly 1.8x headroom over the largest observed Phase 1 WP structured set and 5.8x over its largest structured file, while bounding committed evidence metadata to at most 18 MiB across nine WPs. They are evidence-informed proposed limits, not a claim that V5 evidence has already been measured; the Product Owner must review/adopt them before EN-CI-05B.

The CI validator enforces aggregate and individual limits by reading actual file contents (Git LFS pointers do not bypass the limit). Only UTF-8 text/structured formats on an explicit allowlist—`.json`, `.yaml`, `.yml`, `.md`, `.txt` and `.sha256`—may be committed in the evidence directories. It rejects binary content regardless of filename, unapproved extensions, raw `.raw.log` files and `.zip` archives. Use this repository structure for the permitted small records:

```text
evidence/v5/wp-v5-00/
  red/ green/ integration/ regression/ migration/ candidate/ review/ manifest/
```

Repeat by WP. Each evidence manifest identifies the WP candidate SHA, requirement/scenario IDs, artifact path or immutable object identifier, SHA-256, size, command, exit code, environment, database role/profile, counts, skip reason, retention class and retrieval/access instructions. Summaries and pointers may be committed within both evidence budgets. Raw logs, `.zip` archives, Playwright traces/videos and other large or sensitive outputs must not be committed under `evidence/v5/`. EN-CI-05B adds V5-specific `.gitignore` rules for `evidence/v5/**/raw/`, `evidence/v5/**/*.raw.log` and `evidence/v5/**/*.zip`; it must not rewrite or broadly ignore historical Phase 1 evidence.

Raw logs generated during local development may remain local and gitignored, but local-only files do **not** satisfy candidate acceptance because the independent reviewer cannot reliably retrieve them. For acceptance, the hosted CI runner captures raw/structured output, sanitizes/redacts it under the approved records/privacy policy, scans it for credentials and protected data, and uploads it server-to-server to the owner-approved durable evidence store; a failed scan blocks upload and acceptance until corrected. No upload from the developer's workstation is required. The committed manifest contains the SHA-256 and immutable object pointer. A hash proves integrity only when the reviewer can obtain the corresponding artifact; it does not prove artifact availability, retention, access or recoverability. GitHub Actions artifacts are temporary transport/convenience; the current workflow's 90-day setting is not a V5 retention decision. A GitHub Release or separate branch is not automatically durable or immutable and may be used only if the owner approves its access controls, retention, versioning, recovery and deletion policy. Do not store secrets, personal data or unapproved production/partner information in Git or raw evidence.

The Product Owner, with records/privacy/security and repository-administration input as applicable, must decide the canonical evidence store, access/reviewer permissions, backup/recovery, retention period, deletion/legal-hold process and external reviewer access during EN-CI-00, before WP-V5-00 acceptance work begins. Until that decision and hosted retrieval test are recorded, no WP may be marked accepted based only on GitHub artifacts, local logs or hashes without accessible evidence. If the durable arrangement is not approved or usable, acceptance remains blocked; do not silently downgrade the evidence requirement.

### 10.4 Independent review record

Each WP-candidate and V5-release-candidate review is a separate, append-only record containing:

- Full candidate SHA, WP or release scope, and BRD/PRS/SDD/process versions.
- Reviewer identity and independence/context statement.
- Evidence manifest/hash and the artifacts inspected.
- Commands independently run, exit codes, environment, and limitations.
- Findings with severity, affected requirement/scenario, correction, and closure evidence.
- Approved exceptions, their approving authority, scope, expiration/revisit condition, and evidence.
- Final disposition: `ACCEPTED`, `ACCEPTED_WITH_APPROVED_EXCEPTIONS`, `REJECTED`, or `REVIEW_INCOMPLETE`.

The reviewer produces and signs/attributes the review record. The implementation agent may link it but cannot author the review conclusion or change a rejected/incomplete review to accepted. Gate validation checks that the review record matches the candidate and an allowed disposition before the WP/release status can be accepted.

The reviewer must be technically competent for the claimed acceptance scope and must not have authored or implemented the candidate changes, produced the primary evidence being reviewed, or be approving their own work. A reviewer from the same organization may qualify if they are outside the implementation work and have no material conflict of interest; disclose the relationship and conflict assessment in the record. A separate context means a fresh review session and clean checkout/worktree at the exact candidate SHA, with direct access to the manifest and durable evidence; the reviewer inspects the candidate and independently runs or verifies the required checks rather than relying only on the implementer's summary. This engineering review does not replace required legal, privacy, security, finance or other specialist approval. If a conflict exists or no qualified reviewer is available, appoint an alternate reviewer; until then the disposition remains `REVIEW_INCOMPLETE` and acceptance is blocked. Do not waive independence because a reviewer is unavailable.

Enforce append-only behavior rather than relying on the word “append-only”: protected branches prevent history rewriting, and a CI contract rejects edits/deletions to existing accepted review records. A correction is a new, reviewer-attributed record that references the superseded record. Where available and approved, sign the record or place its manifest in immutable storage; the repository CI check remains mandatory regardless of storage choice.

### 10.5 Candidate layers

Each serial WP produces a WP candidate used to decide whether the next WP may begin. The V5 release candidate is a separate integrated build after WP-V5-08 and all required cross-WP dependencies have been accepted. Its gate reruns the complete regression and cross-cutting acceptance set on one clean commit; it cannot aggregate green logs from different commits as if they were a single release pass.

## 11. Source references

- Current routing and candidate verifiers: `.github/workflows/ci.yml`; `tools/run_phase1_gate.mjs`; `tools/verify_wp1_7_closure.mjs`; `tools/verify_wp1_6_closure.mjs`; `tools/verify_wp6_1_closure.mjs`; `tools/verify_wp5_2_closure.mjs`; `tools/verify_wp5_3_closure.mjs`; `tools/verify_phase1_predecessors.mjs`; `tools/phase1_evidence_scope.mjs`.
- V5 entry/exit/evidence: `SYMPHONY_V5-Implementation-Plan/Implementation/V5/IMPLEMENTATION_SEQUENCE.md`; `SYMPHONY_V5-Implementation-Plan/Implementation/V5/WORK_PACKAGE_TEMPLATE.md`; `SYMPHONY_V5-Implementation-Plan/Implementation/V5/work-packages/wp-v5-00-architecture-and-tenant-foundation.md`; `SYMPHONY_V5-Implementation-Plan/Implementation/V5/work-packages/wp-v5-08-cross-cutting-hardening-and-nfr-acceptance.md`.
- Phase 1 test-first standard: `Implementation-Plan-V4/05-tdd-strategy.md`.
- Cucumber implementation baseline: root `package.json`/`package-lock.json` (`@cucumber/cucumber` locked at 13.3.0); root `cucumber.cjs` and `tools/run_phase1_bdd.mjs` are the Phase 1 baseline. The V5 implementation adds `cucumber.v5.cjs`, `tools/ci/v5-bdd-runner.mjs`, and `tools/ci/v5-acceptance-inventory.mjs`. AT-004 and the 21 WP-V5-01 primary scenarios are recorded as implemented; the remaining inventory scenarios retain their owning work-package status. WP-V5-01 passed hosted CI on candidate `46376ef23cc9488a4656550e06284d56cfa1dbaa`. See `PROCESS_AND_CI_IMPLEMENTATION_STATUS.md` and `WP-V5-01-IMPLEMENTATION-CLOSEOUT.md` for the accepted scope and evidence disposition.
- Governance authority: `SYMPHONY_V5-Implementation-Plan/Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md`, especially its Phase 2/WP mapping, deferred-decision tracker, escalation and Phase 2 exit sections.
- Decision index and tracker: `SYMPHONY_V5-Implementation-Plan/05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md` is the current canonical-ID index; EN-CI-05B creates the YAML source, generated Markdown view, and coverage manifest specified in §10.2 as the operational status/outcome/closure record.
- Decision tracker implementation artifacts: `SYMPHONY_V5-Implementation-Plan/Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.yaml` (baseline source), generated `.md` view, `decision-tracker-coverage.json` manifest, and append-only `decision-tracker-history.jsonl`. `tools/ci/v5-decision-tracker.mjs` imports canonical register IDs, generates the view/coverage and validates fields, coverage, view-hash and history-chain consistency. The imported 55-row baseline still requires source-specific review and owner confirmation before it is treated as an operational approval record.
- CI contracts: `tools/ci/phase-routing-manifest.json`, `tools/ci/active-phase.json` and versioned JSON gate manifests under `tools/ci/gate-manifests/` are checked-in sources of routing and ordered command contracts. Shared manifests include `general-maintenance.json`, `phase0-shared.json`, `phase1-regression.json`, `phase1-closure.json`, `phase2-process.json` and `phase2-post-merge.json`. The V5 `v5-wp-00.json`, `v5-wp-01.json` and `v5-wp-02.json` manifests record their scope contracts; WP-V5-01 and WP-V5-02 implementations and hosted acceptance are complete, and WP-V5-02 development exit is accepted. WP-V5-03 through WP-V5-08 manifests and start evidence remain to be implemented with their executable acceptance scenarios.
- Local process implementation/status: `SYMPHONY_V5-Implementation-Plan/Implementation/V5/PROCESS_AND_CI_IMPLEMENTATION_STATUS.md`; `tools/ci/v5-acceptance-inventory.mjs`, `tools/ci/v5-evidence-policy.mjs`, `tools/ci/v5-bdd-runner.mjs`, `tools/ci/gate-runner.mjs`, `cucumber.v5.cjs`, and `tests/tooling/v5_process_contracts.test.ts`.
- V5 threshold/release distinction: `06_NFR_ACCEPTANCE_SCHEDULE_v2.0_DRAFT.md`; `00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`.

**Provenance:** Prepared from static inspection of the checked-out V5 plan, current Phase 1 workflow/gate scripts, the failed CI output supplied by the owner and the existing Phase 1 TDD/independent-review standards. No tests, workflow modifications or hosted CI runs are claimed by this plan.
