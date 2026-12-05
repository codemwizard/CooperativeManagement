# Prototype Remediation Implementation Plan

**Purpose:** Remediate the incomplete WP3.1, WP3.2, WP3.3, WP4.1, WP6.2, WP6.3 and WP7.1 work described in the Prototype status report, with explicit prerequisite work where the authoritative dependency graph requires it.

**Source baseline:** the current `Prototype` repository working state (not an older archive), especially:

- `evidence/phase1/task-dependencies.yml`
- `evidence/phase1/bdd-work-package-map.json`
- `evidence/phase1/bdd-scenarios.json`
- `Implementation-Plan-V4/implementation/PHASE-1-REMEDIATION-PLAN-v2.md`
- `docs/phase1/PRIVACY_CONTROL_CONTRACT.md`
- `docs/phase1/PURGE_OPERATION_CONTRACT.md`
- `docs/phase1/DEMO_AUTHORIZATION_CONTRACT.md`
- Existing implementation and tests identified in the corresponding work-package sections below.

**Execution policy:** strictly serial. One task, one implementer, one active branch/worktree, one acceptance gate at a time. Do not start the next task until the current task's implementation, tests, review, evidence record and dependency/status update are complete. This is deliberately stricter than the dependency graph's permission for some tasks to proceed independently: prior implementation work was not developed with continuous tests and therefore is not trusted. No parallel coding, test-writing, migration-writing, documentation-writing or “while waiting” implementation is permitted. Do not batch independent test commands concurrently; run the active task's checks serially to avoid shared database, browser-port and test-artifact collisions.

**Carry-forward trust rule:** existing code, tests, documentation edits, task-status edits and local evidence produced before this plan was adopted are untrusted starting material. Inspect them, write or correct the acceptance tests first, demonstrate the expected failure, then retain or replace implementation only after the tests pass. Existing green test output may be used to locate behavior, but cannot satisfy acceptance unless it is rerun after the red/green cycle on the candidate being accepted. Do not rewrite historical evidence as if it came from the new candidate.

**Important scope rule:** this plan does not authorize changing frozen BDD IDs, removing tags, weakening assertions, treating mocks or in-memory substitutes as product acceptance, or inventing product behavior to make a test pass. If a frozen scenario and a contract appear inconsistent, stop and obtain an explicit decision; update the decision register, scenario, owner map and dependency graph before implementation resumes.

---

## Current execution order and status — 2026-11-26

REM-WP3.2 is accepted on clean exact candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`; implementation commit is `ab67eab38c202669763ec780eae30bac123e2807`, and canonical evidence plus raw logs are under `evidence/phase1/wp3.2/` and `evidence/phase1/remediation/wp3.2/2026-11-26/`. REM-WP3.1 runner/profile defects were corrected test-first, then its API suite, typecheck, architecture, traceability, Phase 1 contracts and runner tests passed; all five mapped BDD scenarios passed from a clean worktree on candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`. Its updated task evidence is in `evidence/phase1/wp3.1/task-evidence.json`. REM-WP3.4 is accepted for the bounded test/dev contract on clean candidate `e8795a07d1b75c46925d6af48167212341e235ea`; canonical evidence and command logs are in `evidence/phase1/wp3.4/task-evidence.json` and `evidence/phase1/remediation/wp3.4/candidates/e8795a07d1b75c46925d6af48167212341e235ea/`. This does not certify production key custody, OpenBao backup recovery, legal classification or production retention schedules. The aggregate Phase 1 gate remains open; details are in the WP3.4 evidence limitations and diagnostic note. D-24 remains the bounded authenticated member add/edit path; BDD-PRV-006 is a tenant-scoped read-after-write assertion, not a verify endpoint or lifecycle transition. WP2.2 remains the read-only tenant-scoped authority resolver.

REM-WP3.3 is accepted on exact implementation candidate `60c5aa319eb51306f08750a45d51c3e883fbccdd`. The candidate-bound record `evidence/phase1/wp3.3/task-evidence.json` and raw command outputs cover consent unit/repository/API/PostgreSQL tests, full API and isolated DB packages, typecheck, architecture, traceability and Phase 1 contract validation. The scope map now records the exact fields, tenant and actor authority, transition semantics, test ownership and minimization boundary. REM-WP3.2 was re-audited from starting candidate `b85ea7145dd8c42b5cd9d9473aa33b6a86a8723b`. Its former live-profile omission of PRV-001/002 was demonstrated red/green and fixed; all four mapped scenarios now pass on clean candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`. WP3.1's hardcoded CLI path, fixed evidence path and duplicate simulated consent steps were then found, tested red/green and fixed. The WP3.1 API suite, typecheck, architecture, traceability, Phase 1 contracts and runner tests passed; its five mapped BDD scenarios passed on clean candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`. The next serial task is REM-WP3.4.

WP1.7 implementation and BDD-AUD-004 checks passed historically on `35dcd309e72e2a6c410745c6b77e33dfca6c676d`; its evidence JSON contradicts itself (`gate_verified: passed` and a pending limitation). Running `node tools/verify_wp1_7_closure.mjs 2c32c298b354a80d8c8ce5e73e6bd1853af0008c` fails because the evidence is pinned to `35dcd3…`. Rebind and rerun exact-candidate verification on an eligible clean candidate before WP7.2. Phase 1 remains open pending all graph predecessors, the integrated gate, and independent review.

---
## 1. Completion standard and status vocabulary

A work package is not complete merely because code or a contract exists. Each task must pass all applicable levels below, with evidence tied to the exact candidate commit.

1. **Scope/contract:** accepted requirement, fields, audience, authority, state transitions, failure behavior and out-of-scope behavior are explicit.
2. **Implementation:** production-path code exists at the correct boundary; no test-only substitute is used to claim product behavior.
3. **Focused tests:** deterministic unit/contract tests cover positive, negative, boundary, replay/idempotency and failure cases as relevant.
4. **Integration tests:** actual API, PostgreSQL, role/RLS, browser or build composition is exercised where the BDD owner map requires it.
5. **Regression:** affected package typechecks, architecture/traceability checks and required regression suites pass.
6. **Evidence:** command, exit code, environment/profile, database identity where relevant, candidate SHA, test report/logs and artifact paths are retained. A test source file is not test evidence.
7. **Traceability:** task evidence, BDD owner map, dependency graph and task ledger agree. No task is marked accepted while a mandatory scenario is `@wip`, skipped, pending, mocked-only or not executed on its required product path.

Use these statuses consistently:

- `NOT STARTED`
- `IN PROGRESS`
- `BLOCKED` — name the exact missing predecessor/decision and evidence required to unblock.
- `IMPLEMENTED / NOT VERIFIED`
- `TESTED / NOT ACCEPTED` — focused tests passed, but integration/BDD or candidate evidence is incomplete.
- `ACCEPTED` — all required gates and evidence are complete for the candidate SHA.

A failure is not a reason to mark a task complete with a note. Keep it open and fix the cause in the same serial task, or record a specific blocker and stop the sequence.

## 2. Strict serial execution protocol

For every numbered task:

1. Confirm all graph predecessors are accepted on the candidate being used. Historical evidence for a different SHA is not automatically reusable; inspect its source compatibility and rerun affected predecessor gates where code/schema/contracts changed.
2. Read the exact source contract, frozen BDD scenario and owner-map entry. Record the intended product path before coding.
3. Write/update the task's acceptance checklist and test plan before implementation.
4. Write the task's focused tests before changing production code. Run them against the current implementation and retain the red/failing result that demonstrates the missing or incorrect behavior. If the existing implementation already passes, first verify that the test exercises the full acceptance condition; do not manufacture a failure by weakening or changing the contract.
5. Implement or revise only that task's bounded scope until the same tests pass. Do not opportunistically refactor adjacent modules.
6. Run focused tests after each implementation change; then run package typecheck/build, relevant integration and regression gates in sequence. Never run those commands concurrently against shared services or artifact directories.
7. Review the diff for accidental scope expansion, security regressions, changed frozen scenarios and untracked artifacts.
8. Retain candidate-bound evidence and update the task evidence record, BDD map/graph if legitimately changed, and the separate checklist.
9. Obtain an explicit acceptance decision. Only then move to the next numbered task.

**No parallelism means:** do not delegate WP3.2 while WP3.1 is under review; do not start WP4.1 while WP3 tasks are being implemented; do not build WP6.3 while WP6.2 is awaiting tests. CI may run the single active task's checks, but no other implementation work may proceed during that run.

## 3. Initial baseline and environment gate — before implementation

### B0.1 Establish exact candidate and preserve the current working state

- Work from the current Prototype repository, not a prior archive. Record the current `HEAD`, branch, full `git status --short`, and a reviewable diff/inventory of tracked and untracked changes before editing.
- Preserve the initial state report and all historical logs. Do not discard, silently overwrite, or label existing changes accepted.
- Treat this dirty starting state as an audit baseline only. Before exact-candidate closure verification, assemble the reviewed changes on a clean candidate and record its SHA. Do not run clean-worktree verifiers against this dirty starting tree and interpret their expected refusal as a product test failure.
- Record Node and npm versions and the repository/source provenance.
- Confirm the active toolchain pins in `.nvmrc`, `package.json`, lockfile and CI. The repository pins Node 26.7.0 and npm 12.2.0; use the pinned versions.

### B0.2 Resolve dependency-installation/typecheck ambiguity

An earlier status report attributed a V4 typecheck failure to unresolved imports such as `zod`, `pg`, `kysely` and workspace packages. That is historical and is not evidence that these packages are undeclared or absent: inspect the actual manifests and lockfile first. A later security update exposed mixed Zod majors and duplicate Kysely/React Router versions because the root install had been upgraded without aligning workspace manifests. The workspace manifests and lockfiles now use Zod 4.6.7, Kysely 0.29.9 and React Router DOM 7.18.7 consistently; `npm ls zod kysely react-router-dom --all` and `npm run typecheck:v4` confirm package resolution and type compatibility. Before treating any later import failure as a source defect:

- Run `npm ci` from repository root using the pinned toolchain, recording its result. If install fails or partially changes `node_modules`, stop and restore the locked install before interpreting test/typecheck output.
- Confirm workspace links and package resolution (`npm ls --workspaces --depth=0` or equivalent supported by the installed npm version).
- Run `npm run verify:toolchain`.
- Run `npm run typecheck:v4` on the recorded audit baseline and preserve the complete output. Do not add dependencies or path aliases unless a reproducible failure remains after the lockfile install and manifest inspection.
- If unresolved imports remain after a clean install, classify each as missing dependency declaration, incorrect workspace dependency, TS project-reference issue or actual missing module. Fix only the baseline/toolchain defect in a separately recorded prerequisite task; do not hide it by adding arbitrary dependencies or path aliases.
- Run `npm run verify:arch` and `npm run verify:trace` to capture baseline state.

### B0.3 Validate graph predecessors

Before the first implementation task, inspect the current candidate-bound evidence for these graph predecessors:

- WP3.1: `REM-WP0.7`, `REM-WP0.9`, `REM-WP2.2`, `REM-WP3.2`, `REM-WP3.3`.
- WP3.2: `REM-WP3.6`, `REM-WP0.7`, `REM-WP1.2`, `REM-WP1.5`.
- WP3.3: `REM-WP0.7`, `REM-WP1.2`.
- WP3.4: `REM-WP0.11`, `REM-WP3.2`.
- WP4.1: `REM-WP0.3`, `REM-WP0.5`.
- WP4.2: `REM-WP4.1`; WP4.3: `REM-WP4.2`, `REM-WP0.9`.
- WP6.2: `REM-WP0.6`, `REM-WP2.2`, `REM-WP6.1`.
- WP6.3: `REM-WP6.1`.
- WP7.1: `REM-WP0.9`, `REM-WP0.12`.

Do not infer that a predecessor is complete from a summary or an old CI run. Verify the recorded candidate SHA and the exact scope proved. If any required predecessor is not established, stop and resolve that predecessor first. Do not silently reorder or weaken the graph.

### B0.4 Carry forward prior gate status without overstating it

- WP1.6 and WP2.5 have prior evidence marked passed for candidate `35dcd309e72e2a6c410745c6b77e33dfca6c676d`; inspect their evidence and rerun any checks invalidated by changes before reusing that status.
- WP1.7 implementation/BDD evidence is recorded for historical candidate `35dcd309e72e2a6c410745c6b77e33dfca6c676d`. The task record's `gate_verified: passed` conflicts with its pending limitation. The explicit verifier (`node tools/verify_wp1_7_closure.mjs <candidate-sha>`) passed on the historical candidate but fails when pointed at current HEAD `2c32c298b354a80d8c8ce5e73e6bd1853af0008c`, because the WP1.7 record remains bound to the earlier SHA. Resolve this evidence/current-candidate mismatch before claiming WP1.7 accepted for WP7.2; `verify:phase1` does not replace the explicit verifier.
- None of those prior passes automatically certifies the dirty/current remediation candidate. Revalidate as required after the new candidate is assembled. Preserve the original records as historical evidence rather than editing their SHA to match new work.
- Mark every pre-existing remediation change as untrusted pending its task's red/green test cycle. The previous partial WP3.1, WP3.2, WP4.1, WP6.2, WP6.3 and WP7.1 code/tests are audit inputs, not accepted work.

---

# 4. Ordered implementation sequence

The order below is the required execution order for this remediation wave. It deliberately serializes otherwise independent tasks as a quality-control measure because earlier changes were not continuously tested. This is an execution control, not a claim that the graph requires these extra edges. A numbered task may be marked blocked; later tasks must then wait. Do not parallelize or delegate implementation or test writing.

## Task 1 — REM-WP3.1: Audience disclosure and serialization

**Untrusted carry-forward code/tests to audit:** `apps/api/src/serialisers/masking-serialiser.ts`; `apps/api/src/__tests__/masking-serialiser.test.ts`. Re-prove the requirements with failing tests before retaining or revising this code.

**Existing scope/evidence anchors:** `PRIVACY_CONTROL_CONTRACT.md`; BDD-PRV-006 and BDD-PRV-009 in `evidence/phase1/bdd-work-package-map.json` and `bdd-scenarios.json`. BDD-PRV-005 also touches WP3.3/WP6.3 and must not be incorrectly claimed as solely WP3.1 acceptance.

### 1A. Reconcile exact disclosure semantics

- Map each serializer entry point to the audience and the actual caller. List every field that can contain direct or indirect personal data, including nested objects, arrays, metadata, errors and diagnostic fields.
- Distinguish **field masking** from **record omission**. Returning `{}` is not equivalent to omitting a person record from a response collection. Determine the required behavior from the frozen privacy contract and scenario; do not claim record omission while the caller still emits empty objects.
- Determine whether the required path is event/log serialization, institutional response serialization, or both. BDD-PRV-006 explicitly requires the real event/log serialization path with NRC-shaped canaries. BDD-PRV-009 requires test-profile synthetic-identifier validation. Do not invent a member-list endpoint solely to create a test surface.
- Preserve the allowlisted audience model and ensure no client-provided role controls the serializer decision. Audience must come from trusted server context.
- If a member collection path is required by the approved product contract, specify whether forbidden records are filtered before serialization or whether only fields are redacted. Add only the minimal path required by the accepted contract.

### 1B. Implement the serializer boundary

- Centralize the audience disclosure decision so each API/event/log caller cannot implement its own inconsistent masking rules.
- For institutional audiences, ensure the full response shape is reviewed, not only the obvious NRC field. Check nested person references, identifiers, contact details, member notes, filenames, evidence metadata, error messages and audit payloads.
- Ensure record-level omission, where required, happens at the collection boundary. Do not emit a placeholder row or empty object that reveals membership count unless that disclosure is explicitly accepted.
- Ensure internal authorized cooperative workflows retain only the fields they are entitled to see; avoid globally deleting useful fields for every audience.
- Ensure unknown roles and unknown audience values fail closed.
- Ensure serialization never mutates the underlying domain object or persisted record.

### 1C. Test plan

Unit/contract tests:

- Each approved audience gets the exact allowed field set.
- Institutional roles cannot receive NRC, fallback identifier, name, phone, address, member notes or other prohibited person-level fields, including nested fields.
- A canary value placed in every plausible PII field is absent from serialized API response, event payload, logs and error serialization.
- NRC-shaped canaries and synthetic identifiers are not emitted in plaintext through any covered path.
- Unknown/forged/client-selected audience is denied or receives the safe minimal projection.
- If record omission is required, assert the record is absent from the collection, not represented as `{}`.
- Serialization is non-mutating and deterministic.

Integration/BDD:

- Run BDD-PRV-006 against the real event/log serialization path and inspect captured outputs for canaries.
- Run BDD-PRV-009 against the actual test-profile validation boundary, with accepted synthetic pattern and rejected real/invalid pattern cases.
- Add API response canaries only for an already-approved real product route. If no such route exists, leave that acceptance explicitly blocked rather than inventing one.

### 1D. Acceptance gate

- Focused: `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts` (the workspace script is `vitest run --reporter=verbose`).
- Package: `npm run typecheck --workspace @symphony/api` and `npm run test:api --workspace @symphony/api`.
- Regression: `npm run typecheck:v4`, `npm run verify:arch`, `npm run verify:trace`.
- BDD: execute the exact mandatory tags for BDD-PRV-006 and BDD-PRV-009 using the Phase 1 BDD runner; retain redacted output and candidate SHA.
- Update task evidence and map only after assertions run on the specified path.

**Exit condition:** all required canaries are absent from the real covered outputs; the correct record/field behavior is proved; frozen BDD assertions pass on the required path; no test-only serializer substitutes for the product path.

## Task 2 — REM-WP3.6 predecessor verification: generic field encryption

This is a graph predecessor of REM-WP3.2, not an invitation to expand WP3.6. The dependency graph says WP3.2 reuses generic field encryption and must not redefine it.

- Inspect the existing WP3.6 task-evidence record, tests, provider implementation and candidate SHA.
- Confirm encryption is authenticated, randomized, version-addressable and decryptable only through the approved provider boundary.
- Confirm secrets are not stored in the database, receipts, events, outbox or logs.
- Confirm the provider interface exposes the behavior WP3.2 needs without introducing identifier-specific semantics.
- Re-run the WP3.6 focused gate and typecheck if its evidence does not apply to the current candidate.
- Record the exact evidence and close this verification before Task 3.

**Do not** begin identifier persistence if generic encryption is not accepted. Do not fold identifier normalization, blind-index generation or identity review into WP3.6.

## Task 3 — REM-WP3.2: Identifier encryption and blind index

**Status (2026-11-26): ACCEPTED** on exact candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`; canonical evidence: `evidence/phase1/wp3.2/task-evidence.json`. The live WP3.2 Cucumber profile executes PRV-001/002/003/004; final evidence reports 4 scenarios, 31 steps, zero skipped, and `worktree_dirty_at_start: false`. Full-suite and static/contract gate outputs are in `evidence/phase1/remediation/wp3.2/2026-11-26/`. WP3.1 has since been revalidated on clean candidate `3828824f715cb977ff8b780135f1eb1e59a6ae83`; proceed to WP3.4.

**Untrusted carry-forward code/tests to audit:** `packages/domain/src/privacy/identifier-blind-index.ts`, `packages/domain/src/privacy/key-provider.ts`, and privacy tests under `packages/domain/src/privacy/__tests__/`. Write/rerun tests first; helper-level passing results do not establish persistence, RLS, API matching or rotation acceptance.

**Required predecessors:** WP3.6, WP0.7, WP1.2 transaction boundary and WP1.5 tenant/RLS boundary.

### 3A. Freeze the exact identifier contract before schema work

Use the existing privacy contract as the starting point; do not generalize beyond the mapped BDD scope:

- `nrc`: validate against data-mode rules first; equality normalization trims only outer ASCII space/tab/CR/LF and ASCII uppercases `a-z`; preserve `/` and all other characters; reject control characters; encrypt the accepted original value after outer ASCII trim.
- `community_attested`: trim only outer ASCII whitespace; preserve exact UTF-8 token; index only if a stable token exists; do not treat it as globally unique identity.
- `passport` and `birth_cert`: encryption may be supported, but no blind-index query profile is approved by current Phase 1 scenarios. Do not create an index for them without a separately approved profile.
- No indexes for names, addresses, contact details, free text or arbitrary columns.
- Blind-index scope is tenant + identifier type + key version; never include `person_id` in the equality input.
- Matching is advisory and review-only. No merge, automatic identity choice, global uniqueness assertion or automatic rejection of unrelated actions.

Before migration, produce a field-to-requirement-to-entity-to-command-to-audience-to-retention-to-BDD trace. Every persisted field and transition must map to WP0.7 and the frozen BDD IDs. If the current entity/field model cannot satisfy the contract, stop and request a decision rather than adding speculative columns.

### 3B. Implement durable encrypted identifier storage

- Define a tenant-owned persistence model with a foreign key to the owning person/member record and explicit identifier type.
- Persist ciphertext, encryption algorithm/key version metadata, nonce/IV and authentication tag in the schema representation required by the existing provider. Do not persist normalized plaintext or the HMAC pepper.
- Persist blind-index digest and blind-index key version separately from ciphertext. Use an unambiguous versioned encoding for tenant UUID, type and normalized value.
- Ensure unique constraints are only those approved by the contract. A blind index is a duplicate candidate index, not a global unique constraint.
- Add migration and down/rollback policy consistent with repository migration conventions. Do not create a destructive migration that loses existing identifiers.
- Use the existing transaction runner and tenant context; encrypt, write ciphertext and write index atomically. Any failure must roll back both writes.
- Apply ENABLE/FORCE RLS and the restricted app-role grants required by WP1.5. The query must include tenant scope even when RLS is enabled.
- Ensure all reads/writes go through the repository/service boundary, not arbitrary SQL in API handlers.

### 3C. Implement authorized duplicate review

- Define the minimum review capability from the existing authorization model. Do not create a new role or infer authority from a client role label.
- Review request must be tenant-bound, rate-limited and authorized using trusted persisted authority.
- Return only a minimal candidate reference and safe review metadata. Never return the matched identifier, normalized value, blind-index digest or another tenant's candidate.
- A match must not merge records, alter identity, select a legal identity or block unrelated operations.
- Log/audit the review action without PII or index values.
- Unauthorized review, cross-tenant query and missing key version must fail closed. Missing key material must not be interpreted as “no duplicate.”

### 3D. Implement rotation mechanics within the approved boundary

- New writes use the active blind-index key version only.
- During an explicitly bounded overlap, reads compute candidate digests under the active and still-supported prior versions.
- Re-index is a controlled, tenant-scoped operation. It decrypts through the provider, recomputes the digest, writes the new version and preserves atomicity/idempotency.
- Before retiring an old version, verify that no rows remain indexed under it. The retirement check must be durable and auditable.
- Keep encryption key and blind-index pepper distinct by configuration, key-provider contract and tests. Do not rely only on a local constructor check.
- WP3.4 owns the wider key lifecycle/shredding decision after WP3.2 is accepted; do not claim production key custody from local/test rotation mechanics.

### 3E. Test plan

Domain tests:

- Exact normalization vectors, including ASCII whitespace, case, slash preservation, Unicode preservation and control-character rejection.
- Same tenant + same type + same normalized value + same key version yields same index.
- Different tenant, identifier type or key version yields a different index.
- Community token is exact and not case-folded; absent token produces no index.
- No index generated for passport/birth certificate absent an approved profile.
- Key separation; wrong/missing key version; tampered ciphertext; invalid authentication tag; unavailable key fail-closed behavior.

Database/repository tests:

- Persisted ciphertext decrypts to the accepted original value; plaintext and normalized value are absent from DB columns, logs, events and receipts.
- Ciphertext and index writes are atomic under injected failure.
- Fresh connection can read persisted encrypted data; no in-memory repository substitute.
- `symphony_app` cannot read/write another tenant's rows; absent tenant context returns no data/denies writes; cross-tenant review returns no candidate.
- Concurrent same-tenant writes/reviews behave deterministically without accidental global uniqueness.
- Rotation overlap returns candidates across old/new index versions; re-index is idempotent; retirement refuses while old-version rows remain; retirement succeeds only after completeness proof.

API/BDD:

- BDD-PRV-003: real API + PostgreSQL proves encrypted persistence and duplicate-review result.
- BDD-PRV-004: fallback community-attested identifier path persists and matches only under exact approved token semantics.
- No direct domain helper test may substitute for the required API/database scenario.

### 3F. Acceptance gate

- Focused domain privacy tests.
- `npm run test:wp3.2:runner` verifies the live BDD runner resolves the installed Cucumber CLI and keeps each candidate/run's raw evidence in a unique directory.
- DB migration/repository tests on isolated PostgreSQL.
- Actual app-role/RLS integration test.
- API tests and exact BDD-PRV-003/004 execution.
- `npm run typecheck:v4`, `npm run verify:arch`, `npm run verify:trace`.
- Retain migration output, role identity, DB identity, BDD reports and candidate SHA.

**Exit condition:** encrypted persistence and advisory duplicate review operate through the real API/database path; tenant isolation and rotation mechanics are proven; no identity merge or legal-identity claim is made.

## Task 4 — REM-WP3.3: Minimum required privacy-state persistence

**Existing behavior to audit:** `packages/domain/src/privacy/consent-service.ts` and related privacy tests. The current service is in-memory; any existing test pass is not persistence acceptance.

**Required predecessors:** WP0.7 and WP1.2.

### 4A. Complete the row-by-row scope map

Before migration or API work, produce the missing REM-WP3.3 field/entity/command/transition/test map. For each field record:

- Requirement and exact BDD ID.
- Entity/table and tenant ownership.
- Purpose and lawful basis; do not conflate consent with statutory/legal obligation.
- Grant actor and authority source.
- Withdrawal actor and authority source.
- Effective timestamp semantics and concurrency behavior.
- Retention clock start and evaluation behavior.
- Audience and read restrictions.
- Audit content and PII minimization.

Current bounded minimum fields are consent grant fields plus nullable `withdrawn_at`. Retention evaluation begins at `withdrawn_at`. Do not add a broad consent framework, consent portal, arbitrary retention duration, scheduler or legal rules engine unless a mapped accepted requirement demands it.

### 4B. Implement durable persistence

- Inspect current migrations before adding columns. Reuse existing schema if it can satisfy the exact field semantics; add a migration only where the inspection proves it is necessary.
- Replace the in-memory `Map` as the source of truth with a repository backed by PostgreSQL.
- Persist consent grant and withdrawal atomically through the approved transaction boundary.
- Define duplicate grant/revoke/replay behavior and concurrent withdrawal semantics. Replays must not create duplicate state transitions or shift the original timestamp.
- Ensure withdrawal records `withdrawn_at` once, preserves the original grant and evidence reference, and cannot be silently undone by a repeated grant.
- Retention evaluation must use the persisted withdrawal timestamp and be deterministic under a fixed clock. A missing timestamp must not be treated as a withdrawal.
- Separate consent-dependent processing from statutory register fields supported by a distinct lawful basis. Do not make consent the basis for statutory data merely because it is convenient.
- Keep audit/event payloads free of raw personal data.

### 4C. Implement the actual product boundary

- Add only the API command/read path needed by BDD-PRV-001/002 and the mapped inspection requirements.
- Derive person and tenant identity from authenticated server context, not request-body person IDs or role headers.
- Enforce the requirement that consent exists before consent-dependent personal data is entered.
- Enforce withdrawal's effect on future consent-dependent processing while preserving the historical grant/withdrawal record.
- Keep inspection read-only and scoped. BDD-PRV-008, 015, 016 and 018/019 have their own mapped acceptance and must not be claimed merely because the consent endpoint exists.

### 4D. Test plan

- Consent grant persisted and readable after closing/reopening the DB connection.
- Personal-data entry denied without required consent; allowed with a valid consent record.
- Withdrawal persists exact `withdrawn_at`; subsequent processing is denied where consent is required.
- Retention evaluation uses `withdrawn_at`, not grant time, current time or a caller-supplied timestamp.
- Repeated withdrawal/replay preserves original timestamp and does not create duplicate transitions.
- Concurrent grant/withdrawal is serialized according to the transaction/locking contract.
- Statutory/legal-obligation fields remain available under their distinct basis even when consent is absent/withdrawn, where the accepted legal contract requires it.
- Cross-tenant access denied under actual restricted app role/RLS.
- Audit records contain no raw PII.
- Fresh-process/fresh-connection tests prove persistence; in-memory service tests remain unit tests only.
- Run BDD-PRV-001 and BDD-PRV-002 on the real privacy persistence API + PostgreSQL path. Execute BDD-PRV-005 with its combined WP3.3/WP6.3 ownership only when the WP6.3 route/view is ready.

### 4E. Acceptance gate

- Focused consent/retention unit tests.
- Migration and DB repository tests.
- API integration tests using real DB and restricted role.
- Exact BDD-PRV-001/002 execution.
- Typecheck, architecture and traceability gates.

**Exit condition:** consent grant/withdrawal and retention clock behavior persist across connections and are observable through the required API; statutory/legal basis remains distinct; required scenarios pass.

## Task 5 — REM-WP3.4: Key lifecycle and shredding decision (required downstream privacy prerequisite)

This task is included because WP3.2's rotation mechanics and BDD-PRV-007's crypto-shredding behavior cannot be represented as complete by a helper alone. The graph requires WP0.11 and WP3.2.

**Owner decision received (2026-11-26):** the product-model blocker is resolved. The cooperative is controller, Symphony is processor for cooperative/member processing, the institution remains source of record, and Symphony stores a bounded evidentiary copy. Add `CooperativeTransactionEvidence`, separate identity/link data, and record-specific controller-approved retention. Do not add a generic contribution subsystem or universal retention default. Contract and decision record: `docs/phase1/WP3.4_TRANSACTION_EVIDENCE_AND_KEY_LIFECYCLE_CONTRACT.md` and `evidence/phase1/remediation/wp3.4/2026-11-26/owner-decisions.md`.

**Acceptance candidate:** `e8795a07d1b75c46925d6af48167212341e235ea`. Full domain and isolated DB suites, live BDD-PRV-007, typecheck, architecture, traceability, Phase 1 contracts and WP3.4-specific predecessor verification passed from this clean candidate. The repository-wide predecessor verifier mismatch and aggregate Phase 1 BDD blockers are recorded in candidate evidence; neither is a WP3.4 product-path failure. This task acceptance does not close WP3.5 or Phase 1.

**Implementation choice:** tenant-scoped PostgreSQL persistence under the authenticated cooperative context; per-retention-unit OpenBao Transit keys for test/dev destruction; database restore must consult the surviving key-service state before serving encrypted fields. This proves only the local test/dev database-restore boundary, not production custody or restoration of OpenBao's own backups. Do not proceed to WP3.5 until the required persistence, lifecycle and BDD evidence below pass.

- Confirm the accepted provider composition for each runtime/data-mode tuple.
- Decide and document the Phase 1 key lifecycle boundary: key version creation, active key selection, rotation, retirement, unavailable key behavior, and the meaning/limits of local/test provider evidence.
- Implement the minimum lifecycle behavior required by BDD-PRV-007 without claiming production custody or generalized key-management infrastructure.
- Prove deletion/shredding of the applicable per-subject or per-record encryption key makes the personal payload unrecoverable while pseudonymised transaction facts remain intact.
- Ensure no ciphertext, key material or raw identifier leaks through logs/events/outbox/audit.
- Test successful decrypt before shredding; inability to decrypt after shredding; unrelated tenant/subject keys remain usable; audit and transaction facts survive; retry/replay is safe; failures do not falsely record successful shredding.
- Run exact BDD-PRV-007 with the required persistence/key-provider lifecycle path.
- Retain evidence and close WP3.4 before proceeding to any task that claims the full privacy lifecycle.

## Task 6 — REM-WP3.5: Residency and startup enforcement (required downstream gate dependency)

WP3.5 is not one of the initially reported partial tasks, but it is a direct predecessor of WP7.2 in the authoritative graph and is needed before any later integrated CI/Phase 1 closure can be claimed.

- Verify WP0.11 runtime profile matrix and accepted provider composition.
- Ensure real-data startup refuses an unapproved residency region and unapproved key provider before readiness or mutating DB access.
- Ensure test/demo profiles cannot accidentally select real-data credentials or providers.
- Exercise actual application startup composition, not only a pure matrix helper.
- Test approved region positive case, unapproved region negative case, missing/unknown region, conflicting config, provider mismatch and no DB mutation/readiness on rejection.
- Run BDD-PRV-010 against the real startup boundary.
- Retain startup logs and prove no sensitive config values are logged.

## Task 7 — REM-WP4.1: Purge target guard and table/audit inventory

**Untrusted carry-forward code/tests to audit:** `packages/db/src/purge-target-guard.ts` and `packages/db/src/__tests__/purge-target-guard.test.ts`. Unit vectors do not prove provisioned role privileges or live disposable-target identity.

**Contract:** `docs/phase1/PURGE_OPERATION_CONTRACT.md`; `evidence/phase1/purge-table-policy-matrix.json`; BDD-PRV-011 is owned by WP4.1 and WP4.2.

**Required predecessors:** WP0.3 and WP0.5. This task remains preflight/inventory only. Do not execute purge writes in WP4.1.

### 7A. Reconcile target and role inventory

- Verify exact target database/schema and marker: `symphony_phase1_test.symphony`, marker `symphony-disposable-test:v1`.
- Verify dedicated proposed role `symphony_phase1_purger` is provisioned only in the disposable test database and cannot connect to production.
- Confirm it is not owner, superuser, CREATEDB, CREATEROLE, BYPASSRLS, application role or DDL-capable.
- Verify the purge audit ledger is outside the allowlist and protected so the purge role cannot update/delete it.
- Compare the reviewed table/row policy matrix against the current complete migration/FK inventory. Unknown/new tables must fail closed until classified.
- Confirm global catalogues are preserved and organization-specific control-plane rows have explicit per-table treatment.

### 7B. Harden preflight trust boundary

- Review caller-supplied expected host/port. Ensure the approved expected target is derived from trusted deployment/test configuration, not an untrusted request or caller that can simply pass the observed connection values back as expectations.
- Validate database name, schema, marker, server/connection identity, profile, role, credential isolation, table inventory, audit ledger and privilege set before any destructive statement can be issued.
- Ensure missing/mismatched values fail closed.
- Ensure preflight has no code path that performs DELETE, TRUNCATE, CASCADE, DROP or writes a “successful purge” audit event.
- Ensure refusal/security audit is a separate control-plane action and failure to record it cannot permit purge.
- Ensure SQL is parameterized and catalog inspection is read-only.

### 7C. Test plan

Unit vectors for every absent/wrong/mismatched input:

- Wrong database, schema, marker, host/port, runtime profile, data mode, role, credential identity.
- Superuser/owner/CREATEDB/CREATEROLE/BYPASSRLS/DDL capability.
- Missing or mutable audit ledger; audit ledger accidentally in allowlist.
- Missing table classification, unexpected table, FK/CASCADE risk, changed migration inventory.
- Wrong tenant context and missing tenant context.
- Verify every refusal occurs before the first destructive SQL statement. Use an instrumented query executor and assert zero DELETE/TRUNCATE/DROP/CASCADE statements.
- Verify valid target produces a preflight result only and still performs zero purge writes.

PostgreSQL integration:

- Provision exact disposable DB, marker and dedicated role from controlled setup.
- Connect using the exact purge credentials, inspect `current_user`, database, schema, role attributes, grants and RLS behavior.
- Prove credentials cannot connect to production or other databases.
- Prove preflight rejects all invalid configurations against PostgreSQL.

### 7D. Acceptance gate

- Focused purge guard tests.
- Migration inventory tests.
- Actual PostgreSQL role/privilege integration test on disposable DB.
- `npm run typecheck:v4`, `npm run verify:arch`, `npm run verify:trace`.
- Retain role grants, marker, DB identity and zero-destructive-statement evidence.

**Exit condition:** preflight is proven against the actual disposable PostgreSQL target and actual dedicated credentials; all refusal cases issue zero destructive SQL. WP4.1 still does not claim purge/reseed completion.

## Task 8 — REM-WP4.2: Transactional purge/reseed (required to complete BDD-PRV-011)

This is the direct graph successor to WP4.1. It is required if the goal is to remediate the purge scenario rather than merely leave a preflight guard.

- Implement a separate privileged transaction boundary; do not reuse the ordinary command transaction adapter.
- Run preflight immediately before the first destructive statement using the same connection/target identity that will execute the purge.
- Use explicit individual allowlisted tenant-predicated DELETE statements. No TRUNCATE, CASCADE, DROP SCHEMA, dynamic “delete all tables” discovery or owner/RLS bypass.
- Set transaction-local tenant context using parameterized SQL. Wrong/unset tenant context must delete zero rows.
- Preserve global catalogues and the audit ledger.
- Restore deterministic seeds after purge.
- Write success audit atomically with purge/reseed; failed transaction must not leave a success audit entry.
- Refused/attempted operations use separate security audit and are never represented as successful.
- Test successful purge, rollback at each stage, repeatability, tenant isolation, catalogue preservation, audit immutability and deterministic seed restoration using the actual dedicated credentials.
- Verify a second run produces the expected stable state and does not broaden scope.

**Exit condition:** BDD-PRV-011's complete success/refusal/rollback/audit assertions pass against disposable PostgreSQL.

## Task 9 — REM-WP4.3: Purge CLI and BDD integration

- Add/complete the narrow CLI entry point only after WP4.2 is accepted.
- Ensure CLI accepts no arbitrary target/tenant/table overrides beyond the contractually approved inputs.
- Add confirmation and explicit test-only guardrails; no production invocation path.
- Execute BDD-PRV-011 through the CLI/product path, not by directly invoking a repository helper.
- Retain CLI output, database before/after inventory, audit record and test report.
- Update the dependency graph and task evidence only when the exact scenario passes.

## Task 10 — REM-WP6.2: Demo controls and server authorization

**Untrusted carry-forward code/tests to audit:** `apps/workspace/src/demo/DemoPanel.tsx`, `apps/api/src/demo-reset-authorization.ts`, `docs/phase1/DEMO_AUTHORIZATION_CONTRACT.md`, and `evidence/phase1/wp6.2/implementation-blockers.md`. The pure authorization helper and UI gating do not prove a wired authenticated server route or zero-mutation denials.

**Required predecessors:** WP0.6, WP2.2 and WP6.1. The Vite build flag is presentation gating only; it is never server authorization.

### 10A. Close actor/tenant and target-marker decisions

- Identify the approved synthetic demo tenant and actor(s) from trusted configuration. Do not invent real-looking identities or reuse ordinary staff/admin accounts.
- Establish a server-trusted target-marker source that proves the database is the designated disposable demo target. Do not accept marker claims from the browser.
- Confirm the configured demo actor is linked to trusted persisted session identity and the configured tenant. No role header, body actor ID or client-selected tenant can grant authority.
- Confirm the exact reset operation and allowed resources/commands. Demo reset must not invoke the general WP4 purge operation.
- If actor/tenant provisioning or target marker has no approved source, stop and retain reset disabled. Do not bypass the missing decision with a hardcoded local default.

### 10B. Complete server route and mutation boundary

- Add the smallest explicit reset route required by the approved contract.
- Resolve session actor and tenant from server authentication context.
- Run `authorizeDemoReset` (or the canonical equivalent) before any data access/mutation.
- Verify runtime profile, APP_ENV, DATA_MODE, synthetic-only scope, target marker, actor and tenant on the server.
- Ensure the route can affect only the configured synthetic tenant and exact allowlisted demo resources.
- Explicitly deny real-data, staging, production, unknown profile, missing marker, wrong actor, wrong tenant, forged claims, arbitrary target and purge action.
- Ensure reset is atomic or safely retryable and produces a privacy-safe audit event.
- Ensure `VITE_DEMO` does not appear in the server authorization decision.
- Ensure no API response leaks configured secrets or arbitrary target metadata.

### 10C. Complete UI behavior

- Render controls only when the build flag is enabled; verify production build excludes the demo panel and reset controls.
- UI must show that data is synthetic and identify the narrow scope of the operation.
- Require explicit confirmation before reset.
- Disabled or denied controls must explain why access is unavailable without revealing secrets.
- Handle server denial and network failure without claiming reset success.
- Do not expose reset action in ordinary product screens or to unauthorized personas.

### 10D. Test plan

API authorization unit tests:

- Positive configured synthetic actor + tenant + demo profile + marker.
- Deny production/real-data/staging/unknown profile.
- Deny missing/incorrect marker, wrong actor, wrong tenant, forged actor/tenant/role claims, arbitrary target and purge request.
- Deny when trusted session context is missing or contradictory.

API integration tests:

- Actual authenticated session invokes route; unauthorized requests make zero row changes.
- Authorized request changes only allowlisted demo-tenant data.
- Other tenant rows unchanged; real cooperative rows unchanged.
- WP4 purge service is never called.
- Audit is written safely and only after the intended operation succeeds.
- Retry/failure behavior is deterministic.

Workspace/browser tests:

- Build flag off: no panel/control in DOM and no reset affordance.
- Build flag on: panel is visible only under supported demo composition.
- Confirmation required; cancel performs no request; confirm calls the route once.
- Unauthorized server response leaves data unchanged and displays accessible denial.
- Production bundle contains no demo panel/reset route code if that is the approved build contract.

BDD:

- Run BDD-UXW-010 and any explicitly mapped demo scenario through browser + API + persisted session.
- Do not count the pure authorization helper test as route acceptance.

### 10E. Acceptance gate

- Focused API authorization tests.
- API route integration tests against disposable PostgreSQL.
- Workspace unit/browser tests.
- Production build exclusion assertion.
- Exact mapped BDD and accessibility checks.
- Typecheck, architecture and traceability gates.

**Exit condition:** authorized synthetic demo actor can execute only the approved reset against the marked demo tenant; all negative cases make zero mutations; production build and real-data profiles expose no reset path.

## Task 11 — REM-WP6.3: Capability and presentation acceptance

**Untrusted carry-forward code/tests to audit:** `apps/workspace/src/components/EvidenceStandingChip.tsx`, `present-evidence.ts`, `EvidenceRegisterPage.tsx`, `ProvenanceDrawer.tsx`, and chip tests. Passing chip unit tests do not prove route audiences, blocked actions, provenance, BDD or accessibility acceptance.

**Required predecessor:** WP6.1. This task does not depend on WP6.2's reset feature; it is placed after WP6.2 solely to enforce the requested single serial queue.

### 11A. Freeze presentation claims and audiences

- Read Feature 10 and the BDD owner map for all scenarios assigned to WP6.3.
- Use deterministic synthetic fixtures/profile. Do not require demo reset or claim demo reset is a prerequisite.
- Define allowed evidence statuses and the exact meaning of each status. Unknown status must map to a safe fallback.
- Define what the interface may claim for cooperative, verifier and institutional audiences. Do not imply verification, assurance, legal compliance or institutional approval that the evidence does not support.
- Identify which blocked actions need explanation and which actions must not be offered to a read-only or unauthorized audience.

### 11B. Complete the status component

- Preserve text + shape distinction; colour must not be the only signal.
- Verify accessible name/description and contrast/keyboard behavior.
- Ensure unknown status is safe and no raw internal enum is rendered.
- Verify status includes only supported metadata and does not invent verifier, version, assurance class or completion state.

### 11C. Complete blocked-action UI

- For each blocked action, show a concise reason and the unmet capability/authority requirement without exposing internal security details or another tenant's data.
- Do not render a button that appears executable when the action is unsupported or unauthorized.
- Preserve keyboard focus and announce state changes accessibly.
- Ensure blocked actions do not issue API requests.

### 11D. Complete provenance drawer

- Replace skeleton/placeholder content with the complete contractually supported provenance view.
- Show source/evidence reference, version, relevant actor/institution, time, scope and verification/assessment state only where those facts are available and authorized.
- Distinguish source evidence, assessment, verifier action and institutional decision. Do not collapse them into one generic “verified” status.
- Ensure drawer is keyboard accessible, focus-managed, closable and navigable.
- Do not expose personal identifiers or evidence content to audiences that lack access.
- If any provenance field has no authoritative source, show it as unavailable/unknown or omit it; do not fabricate it.

### 11E. Institutional audience presentation

- Implement exact audience wording from the accepted workspace contract.
- Ensure institutions see only their approved evidence/status and capability gap context.
- Do not overstate cooperative verification or institutional endorsement.
- Ensure member-level PII remains absent in all institutional responses and rendered DOM; this must be tested end-to-end with canaries.

### 11F. Test plan

Component tests:

- All known statuses render expected text, shape and accessible label.
- Unknown status renders safe fallback; no raw enum.
- Blocked actions show reason, are not executable and preserve focus.
- Provenance drawer exposes all required fields when authorized and omits unavailable/unauthorized fields.
- Drawer keyboard navigation, Escape/close behavior, focus return and screen-reader semantics.
- Institutional language assertions reject unsupported claims and banned wording.

Route/browser tests:

- Rendered route uses trusted session/audience context, not a client-selected persona.
- Institutional audience cannot see PII canaries in API payload or DOM.
- Cooperative/verifier/institutional audiences receive distinct permitted views.
- Synthetic fixtures are visibly identified and never presented as real records.
- Unsupported actions issue no network request.

BDD:

- Execute the exact WP6.3-owned Feature 10 scenarios, including BDD-UXW-003, BDD-UXW-004, BDD-UXW-009, BDD-UXW-013 and BDD-UXW-015 where the owner map assigns them.
- Execute the WP6.3 share of BDD-PRV-005 together with WP3.3's API masking proof; neither owner may claim the shared scenario alone.
- Run axe/accessibility checks on the actual rendered routes.

### 11G. Acceptance gate

- Focused component tests.
- Workspace package tests and build.
- API/browser audience canary tests.
- Exact mapped BDD scenarios.
- `npm run test:a11y`, `npm run typecheck:v4`, `npm run verify:arch`, `npm run verify:trace`.

**Exit condition:** all mapped views and blocked states are accurate, accessible and audience-safe; provenance is complete to the extent supported by authoritative sources; BDD and accessibility evidence is retained.

## Task 12 — REM-WP7.1: Gate command contract

**Existing code:** `tools/phase1-contracts.js`, `tests/tooling/phase1_contracts.test.ts`, root scripts in `package.json`, CI in `.github/workflows/ci.yml`.

**Untrusted carry-forward code/tests to audit:** `tools/phase1-contracts.js` and `tests/tooling/phase1_contracts.test.ts`. **Required predecessors:** WP0.9 and WP0.12. This task is intentionally last in this serial wave so the validator can be checked against the actual task scripts and evidence formats after preceding tasks are re-audited.

### 12A. Define the gate inventory

- Enumerate required Phase 1 checks from the approved gate contract: toolchain, typechecks for every package, architecture, traceability, unit, DB/migration, API, workspace, BDD, browser/accessibility, legacy floor and task-specific closure verifiers.
- For each command record: owner, purpose, prerequisites, required environment variables, expected output/artifact, and whether it is safe on a developer machine or requires isolated PostgreSQL/CI.
- Check whether the command itself loads `.env.local`/`.env`; do not assume npm or Vitest loads these files. In particular, prove that the DB package command receives the required isolated-test URLs when invoked both directly and from the aggregate gate. Add/fix the approved runner or script wiring before treating missing-variable failures as product failures.
- Prove the local disposable PostgreSQL fixture grants the migration identity the required membership/`SET ROLE` capability for `symphony_outbox_writer`. The observed Phase 1 BDD failure is a blocking test-environment issue until this is corrected and the migration/BDD gates pass; do not weaken the migration or skip those scenarios to get green.
- Include the explicit WP1.7 exact-candidate verifier in the predecessor/evidence inventory, because it takes a SHA argument and is not present as a standalone command in `verify:phase1`.
- Ensure commands run in the intended workspace/root and use the committed lockfile/toolchain.
- Ensure no required suite is omitted because it is expensive or currently failing.
- Ensure no optional/demo/legacy command is accidentally substituted for the V4 product acceptance path.

### 12B. Strengthen contract validator

- Assert exact command ordering where order matters (predecessor gates before dependent gates; typecheck/architecture before acceptance; final integration after all required suites).
- Assert all mandatory scripts are present and point to the intended files.
- Assert shell/Node orchestration propagates non-zero child exit codes and does not swallow rejected promises or subprocess errors.
- Assert no `|| true`, ignored exit status, `continue-on-error`, shell pipeline without `pipefail`, or catch-and-log-and-exit-zero path can convert a failed required check into success.
- Assert all required package typechecks are included, including workspace packages; avoid relying on a root build that omits V4 packages.
- Assert BDD tags and scenario ownership are not weakened to make the gate green.
- Assert evidence validator rejects missing candidate SHA, missing command output, stale candidate evidence, empty/zero-step reports and incomplete required scenario sets.
- Validate the actual CI workflow calls the approved gate and retains artifacts even on failure.

### 12C. Test plan

- Unit/contract tests for correct command order, required script presence, expected script targets and complete package coverage.
- Mutation tests: temporarily point a required command to a failing child process and prove the gate exits non-zero; restore the source immediately and record the test.
- Failure propagation tests for rejected async child process, spawn error, signal termination and missing executable.
- Tests for absent script, malformed command, missing evidence, stale SHA, missing BDD scenario and skipped/@wip scenario.
- CI workflow static assertions prove required job is not optional and does not use `continue-on-error` for mandatory gates.
- Run the actual full gate on a clean checkout/CI candidate and retain the run URL/ID, logs and artifacts.

### 12D. Acceptance gate

- `npm run test:phase1:contracts`.
- `npm run verify:phase1:contracts`.
- `npm run typecheck:v4`.
- `npm run verify:arch`.
- `npm run verify:trace`.
- Run the exact approved aggregate gate in clean CI and verify a deliberately failing required child causes the workflow to fail. Do not sabotage the main branch; use a temporary test fixture/branch and retain the negative-test evidence.

**Exit condition:** the validator proves required commands, ordering, package coverage, scenario/evidence completeness and failure propagation; the real CI run demonstrates the gate is mandatory and candidate-bound.

---

## 5. Final integrated acceptance and closeout

After Task 12 is accepted, do not automatically declare the entire Phase 1 remediation complete. First reconcile what this wave actually closed against the authoritative graph.

### 5A. Candidate-bound integrated verification

On one clean candidate SHA, run the approved full Phase 1 gate only after every direct predecessor of that gate is accepted. The current root script `verify:phase1` includes many suites and verifiers; it is an aggregate gate, not a substitute for focused task gates or the explicit WP1.7 SHA-argument verifier above. Run commands serially, not concurrently.

Expected command family includes, where prerequisites and environment are satisfied:

- `npm run verify:phase0`
- `npm run verify:phase1:contracts`
- `npm run verify:phase1:predecessors`
- `npm run typecheck:v4`
- `npm run verify:arch`
- `npm run test:unit`
- `npm run test:db:migrations`
- DB package tests
- API and workspace tests
- WP6.1 route/browser tests
- Phase 1 BDD runner
- WP6.2/WP6.3 exact scenario and accessibility runs
- WP4.1/WP4.2/WP4.3 purge acceptance
- WP3.2/WP3.3/WP3.4/WP3.5 privacy acceptance
- `npm run verify:trace`
- `npm run verify:phase1` only when its complete predecessor set is ready.

Use isolated disposable PostgreSQL databases and the exact restricted roles for DB acceptance. Never run purge tests against a non-disposable or real-data database.

### 5B. Evidence package

For every accepted task retain:

- Task ID and title.
- Candidate SHA.
- Source paths changed.
- Contract/decision references.
- Exact commands and environment profile.
- Exit codes and complete logs.
- Test reports and BDD JSON/report output.
- DB migration/role/target identity evidence where relevant.
- Browser screenshots or trace artifacts where relevant, redacted for PII/secrets.
- Known limitations and any deferred scope.
- Reviewer/acceptance decision and date.

Do not edit old evidence to make it appear to belong to the new SHA. Re-run the check or explicitly mark the old evidence as historical.

### 5C. Graph and BDD closeout

- Update `evidence/phase1/task-dependencies.yml` only when an actual technical predecessor relationship changes and the reason is recorded.
- Update `evidence/phase1/bdd-work-package-map.json` only when an approved ownership/path change is made; preserve frozen scenario IDs.
- Ensure each BDD scenario is executed on its required product path and has one authoritative owner or explicitly shared ownership as currently recorded.
- Ensure the task evidence status and separate checklist agree.
- Keep WP7.2 and WP8 open until all their own direct predecessors and integrated evidence requirements pass. WP7.1 acceptance is not WP7.2 acceptance and is not Phase 1 closure.

---

## 6. Explicit non-goals and stop conditions

Do not:

- Add a member-list endpoint solely to satisfy a test if no approved product requirement calls for it.
- Treat `{}` masking as record omission.
- Add blind indexes to fields without an approved normalization profile.
- Automatically merge duplicate identities or infer legal identity from a match.
- Treat local/test key rotation as production key custody.
- Expand WP3.3 into a generalized consent-management or retention platform.
- Treat a read-only purge preflight as successful purge/reseed.
- Use the app role, table owner, superuser or BYPASSRLS for purge execution.
- Let the demo build flag authorize server operations.
- Let demo reset call the WP4 purge operation.
- Present evidence as verified or institutionally approved without the underlying authority/evidence.
- Weaken frozen BDD scenarios, remove tags, replace product paths with mocks or accept a test-only adapter as product evidence.
- Mark any task `ACCEPTED` without candidate-bound evidence.

Stop and request a decision when:

- The approved requirement does not identify the product path or audience.
- The source contract and frozen BDD assertion materially conflict.
- A migration would require an unapproved data-loss or identity-model decision.
- No authoritative source exists for actor, tenant, target marker, role or institutional status.
- A key is missing or unavailable and the code would otherwise silently return “no match.”
- A test failure exposes an architecture/contract gap rather than a local implementation defect.

---

## 7. Required output artifacts from the implementation wave

1. Updated implementation source and migrations for accepted tasks only.
2. Focused tests and product-path integration/BDD tests.
3. Candidate-bound task evidence under the repository's established evidence conventions.
4. Updated dependency graph/BDD map only for approved changes.
5. A completed copy of `Prototype-16-Remediation-Task-Checklist.md` (the companion file) with each atomic item checked only after its evidence is retained.
6. A final review note stating exactly which tasks are `ACCEPTED`, `TESTED / NOT ACCEPTED`, `BLOCKED` or still `NOT STARTED`.

**The implementation queue is complete only when every in-scope task has a determinate status. The Phase 1 programme is complete only when its separate integrated gate and independent closure review pass.**
