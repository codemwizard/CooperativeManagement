# Phase 2 AI Agent Execution Guide

**Document ID:** SYMPHONY-V5-AI-EXEC-001
**Status:** Execution instructions under the effective owner authorization
**Applies to:** V5 Phase 2, WP-V5-00 through WP-V5-08, and process-enablement work required to make those WPs executable and verifiable.

## 1. Mission

Complete Phase 2 implementation in the serial order WP-V5-00 through WP-V5-08. Complete the process code, test support, architecture, evidence, documentation and verification required to implement and accept that work. Do not leave required implementation work as a future-phase recommendation or stop at a plan, inventory, scaffold, or routing-only CI pass.

Before the first product behavior change in a WP, implement and pass that WP's `V5-WP-START` gate. The start gate is a test-first control, not a reason to defer the work needed to make it executable. For WP-V5-00, implement the gate mechanism and its WP-V5-00 contract, run its test-only expected-red candidate, retain and verify the evidence, and then proceed into WP-V5-00 implementation.

## 2. Authority and decision handling

Use these sources in this order and read them before changing product behavior:

1. [Owner Implementation Authorization and Gate Override](../../00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md) is the effective owner authorization. It authorizes Phase 2 development immediately. Missing formal sign-offs, draft document labels, pack hashes, unresolved PB legal/policy items, and unapproved quantitative NFR values are not reasons to stop development.
2. [Consolidated Decision Register](../../05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md) is the canonical source for decision IDs and recorded decisions. Preserve its IDs and meaning. Do not recreate decisions from memory or make a second competing registry.
3. [Phase and WP Governance and Execution Model](../PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md) governs the distinction between implementation and release/activation, and how unresolved decisions are tracked and contained.
4. [Process and CI Remediation Plan](PROCESS_AND_CI_REMEDIATION_PLAN.md) governs TDD, Cucumber, routing, gates, evidence, candidate identity and review.
5. BRD, PRS, SDD, implementation sequence, traceability matrix, QA features, and the selected WP card define product scope and expected behavior, subject to the effective owner authorization above.

### 2.1 Resolve implementation decisions; contain external policy decisions

Classify each uncertainty before treating it as a blocker:

- **Implementation or architecture decision:** a missing technical choice that prevents correct behavior, data integrity, security, tenant isolation, testability, or a coherent module boundary. Investigate the repository and governing requirements, identify viable options, choose and document a technically sound recommendation, and implement it now. Present the choice, rationale, tradeoffs, reversibility and affected scope to the Product Owner for confirmation as work proceeds. Do not leave the decision as an unimplemented TODO. If an answer is genuinely required from the Product Owner, raise the narrow question immediately, continue all independent work, and do not broaden its impact beyond the affected behavior.
- **Policy, legal, commercial, provider or quantitative value:** when the owner authorization permits development and the value can be represented safely, implement the workflow now using synthetic data and a replaceable configuration, adapter, placeholder, provisional state, validation hook or feature flag. Clearly label provisional/simulated results and prevent them from causing live commitments or being represented as approved facts. Record the proposal and ask for confirmation during implementation; do not wait for confirmation to build or test the authorized implementation.
- **Explicit live-use boundary:** keep live disclosure, production provider activation, binding commitments, money movement, and pilot/production use disabled where the authorization or governance documents require it. Implement and test the full synthetic/configurable path and the activation guard now. A future live-use approval is not permission to leave the development workflow unfinished.

The owner has authorized development and asked the agent to surface proposed decisions for confirmation. Do not reinterpret those confirmation prompts as approval gates or make policy/configuration questions block unrelated coding, tests, migrations, or process work.

### 2.2 No silent deferral or shallow completion

- Do not mark a task complete because a document, interface, stub, inventory row, mock, or CI route exists. Prove the required runtime boundary with its tests.
- Do not remove, weaken, skip, or reclassify a required behavior to make CI green. Correct the implementation or, where the source behavior itself is at issue, present the proposed authority change and record it through the controlled decision process.
- Keep discovered defects in the serial task and add regression coverage at the layer that exposed them.
- Maintain an explicit task list. Every item must finish with implementation and evidence, or be reported as an actual narrow blocker with its cause, attempted resolution, affected scope, and owner question. Do not relabel ordinary remaining work as a blocker.

## 3. Required agent workflow

### Step 1 — Establish the checkout and task boundary

- Confirm the local `main` base, clean worktree, tool versions, and current repository state.
- Create a new `codex/` feature branch from local `main`; do not push to origin.
- Read this guide, the authority documents above, the V5 README, implementation sequence, repository baseline, target source tree, traceability matrix, and the next eligible WP card and QA features.
- Confirm the Phase 2 authorization and record its reference in the work evidence. Do not treat draft headers or policy/legal items listed in the override as development stops.

### Step 2 — Reconcile the WP contract before implementation

For the next serial WP, produce a machine-checkable scope reconciliation containing:

- requirement IDs and their source sections;
- AT/NAT scenario IDs and positive/negative outcomes;
- exactly one primary requirement, owning QA card and WP for every scenario;
- covered requirement IDs, feature paths, step-definition paths, tags and runner profile;
- dependencies and accepted predecessor evidence;
- database roles, tenant/security boundaries and required test layers;
- policy/configuration decisions, approved interim treatment, activation limits and decision-register references; and
- any real implementation/design question, the proposed resolution, and its impact.

Resolve mapping conflicts against the authoritative BRD/PRS/SDD, traceability matrix, QA card and WP card before relying on the inventory. Do not let a scenario be assigned to a WP while its QA ownership contradicts the source plan.

### Step 3 — Complete V5 process infrastructure as implementation work

For EN-CI-05B, finish and verify the actual deliverables, not only the plans:

1. Implement the deferred-decision tracker source, generated view, coverage manifest, baseline import, append-only hash-chained history and validators. Populate it by reconciling every applicable canonical decision ID against the source register. Confirm operational design choices with the owner while implementing; do not wait to begin.
2. Implement the development evidence integration with the installed local SeaweedFS service: sanitize and scan candidate evidence, upload it with a SHA-256 manifest, retrieve it using the local CI identity, and verify integrity. The local store is temporary development infrastructure; production/UAT durability, backup, reviewer identity, Object Lock, and retention are deferred and must not block this development work.
3. Complete the isolated V5 Cucumber execution path: configuration/profile, fixtures/world lifecycle, per-WP selection, raw output, structured report, count reconciliation, fail-closed skip/undefined/missing-scenario checks, and separation from Phase 1 reports.
4. Create the versioned gate manifest for each WP with its ordered exact commands, purpose, scope, environment, timeout, expected result, scenario IDs/counts, evidence paths and retention class. Keep future WPs' status honest: a manifest may exist before its product behavior is implemented, but that WP's start gate must fail until its tests are executable and its required red evidence is valid.
5. Implement evidence size/format/sanitization enforcement and the required workflow protections. Record proposed configuration and rule choices for owner confirmation; do not use an unresolved configuration question to halt local implementation.

### Step 4 — Make and pass the selected WP's start gate

For the selected WP, implement `V5-WP-START` so CI verifies all of the following before product behavior changes:

1. Source branch unambiguously selects the same phase/WP as the manifest; PR classification uses the source/head branch.
2. The selected WP manifest exists, validates, and names the exact mandatory behavior and non-BDD checks.
3. The WP card, scenario inventory, feature files, QA ownership, requirement mapping, test-only change and manifest agree on selected IDs and expected counts.
4. All required tests/support are executable against the real claimed boundaries while production behavior is unchanged. A feature file without executable steps is insufficient.
5. The development test-only run produces the declared behavior assertion failure. The gate rejects unexpected pass, unrelated assertion failure, infrastructure failure, missing or invalid report, `@wip`, filtered, skipped, pending, undefined or missing mandatory scenarios.
6. If behavior already passes on the baseline, the record includes that pass and an approved mutation/negative control; never manufacture red evidence.
7. An unconditional finalizer captures output after a nonzero test exit, sanitizes/scans it, uploads to the local development SeaweedFS store, retrieves it using the same development CI identity, verifies its hash, and records exact base/test-only SHAs, command, environment, expected signature and counts.
8. Any upload, scan, retrieval, hash, manifest or report failure fails the development start gate. Production/UAT backup, retention, external reviewer access and hosting are not prerequisites for this development gate.

Wire this as a required, visible CI check. The process-only gate is never equivalent to product WP start readiness. Missing, malformed, duplicate, mixed, or unsupported branch selection fails before WP work begins.

### Step 5 — TDD implementation after start-gate pass

Once `V5-WP-START` passes for the selected WP:

1. Begin production behavior changes only after the test-only candidate and red evidence are retained.
2. Make the smallest change that satisfies the contract; preserve architectural invariants in the owner authorization and the selected WP.
3. Re-run the same test red-to-green, then relevant unit, integration, PostgreSQL/migration, restricted-role/RLS, API, BDD, browser, accessibility, build, type, architecture and traceability checks required by the claim.
4. Use synthetic/configurable implementations for unresolved policy/provider/legal values; test that provisional data cannot be treated as verified or trigger live activity.
5. Run the applicable shared Phase 1 regression and accepted predecessor compatibility checks. Investigate every failure; do not carry an unexplained failure forward.
6. Bind all green and regression evidence to the clean candidate SHA. A source/config/test change after the run creates a new candidate and requires rerunning the affected gate.
7. Obtain an independent review of the exact candidate and evidence before accepting the WP or starting its successor.

Proceed serially: WP-V5-00, then WP-V5-01 through WP-V5-08. Do not start a successor until its predecessor has accepted exit evidence.

### Step 6 — Verify the process and hosted enforcement

On the clean process-readiness candidate, run focused contracts and validators, then the full `npm run verify:phase2:process` gate. Include positive and negative simulations for push, PR-head, protected-ref, malformed selection, conflicts, expected-red classification, finalizer-after-failure, upload/retrieval and hash validation. Run the local development `V5-WP-START` test-only job for WP-V5-00 against SeaweedFS and verify exact SHAs, command, evidence pointers and read-back hashes. A GitHub-hosted job cannot reach the developer workstation's loopback service; connecting one requires a development runner with a private path to SeaweedFS and is optional infrastructure, not a production/UAT prerequisite.

Record hosted branch rules, CODEOWNERS requirements, required checks, bypass configuration and audit visibility from the actual repository settings. Local tests cannot establish live GitHub enforcement. Retain an independent process review and update the status document only with evidence-backed outcomes.

## 4. Known starting gaps to resolve, not reasons to stop

At the time this guide was added, the process CI pass covered routing/process checks; it did not prove `V5-WP-START`. Repository inspection identified these implementation gaps:

- `tools/ci/phase-routing-manifest.json` contains a `v5-wp-{wp}` route template, but no WP-V5-00 gate manifest or required start-gate job exists.
- `tools/ci/v5-bdd-runner.mjs` and the inventory validator are implemented. The inventory now tracks executable scenarios individually through `qa/v5-step-definition-map.json`: AT-004 has test-only command-bus steps; the remaining scenarios are still planning-only. WP-V5-00 has one primary inventory scenario: AT-004, whose canonical primary requirement is DOM-001. A01 is the WP's primary QA card and C06 owns AT-004; those are distinct scopes, not a QA ownership conflict. AT-004's WP-V5-00 contract is the reusable operational-context invariant at the real command-bus transaction boundary. WP-V5-02 and WP-V5-03 own its project/geography and Activity API implementations respectively; WP-V5-03 must add integration coverage through the production Activity command/API.
- The current V5 evidence checker validates committed file types/size; it does not upload to or retrieve from a durable store. Implement and exercise that path.
- The referenced operational deferred-decision tracker, generated view, and coverage manifest are not yet present. Implement and validate them from the canonical decision register.
- The branch classifier can name product WP gates, but each WP needs a validated gate manifest and workflow/check behavior. A route name alone is not a runnable gate.

These are code, test, integration and evidence tasks. Work through them under the authorization in §2; do not convert them into approval blockers.

## 5. Definition of “ready to start Phase 2”

The first product implementation may begin when WP-V5-00's `V5-WP-START` has actually passed on its test-only candidate and the local development evidence is retrievable and hash-verified from SeaweedFS. The gate validates the branch, manifest, trace mapping, executable test support, expected red (or baseline-pass/negative-control path), and development evidence retrieval. Production/UAT storage and recovery requirements remain later release concerns.

The process is not ready merely because routing CI passes, a gate manifest exists, the inventory validates, or a local test fails. It is ready when the implemented start-gate workflow has run successfully on the exact candidate and proves every required condition above. Then continue through all nine WPs serially and complete their implementation and acceptance work; do not describe policy values intentionally left configurable as unfinished development.

## 6. Agent reporting format

At each meaningful checkpoint, report:

- completed work and exact commit/candidate SHA;
- commands and results, with pass/fail/skip counts;
- retained raw/structured evidence and hashes/pointers;
- proposed decisions needing owner confirmation, with recommendation, alternatives, scope, reversibility and impact;
- actual implementation/design blockers, if any, with evidence and the narrow affected scope; and
- the next concrete implementation action.

Do not report a policy/configuration confirmation request as a blocker. Do not claim readiness or completion without the gate run and evidence that demonstrate it.
