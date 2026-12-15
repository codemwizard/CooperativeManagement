# WP-A01 — Repository baseline and agent tooling

**Status:** Proposed  
**Increment:** A — Reconcile baseline  
**Dependencies:** None  
**Owner decision required:** Yes, for dependency and CI changes

## 1. Outcome

Produce a verified V5 repository baseline. Confirm the source tree, migration state, available verification commands, existing capability status and AI coding controls. Do not implement business features in this work package.

## 2. Source requirements

- V5 SDD §2, §7.1, §15–§17 and SDD-OD-01.
- V5 PRS §14–§16 and §19.
- Root `AGENTS.md`.
- `Implementation/V5/REPOSITORY_BASELINE.md` and `TRACEABILITY_MATRIX.md`.

## 3. Scope

### In scope

- Confirm the actual checkout revision and working-tree state.
- Verify Node, npm and PostgreSQL toolchain pins.
- Confirm migration registry and applied state in an authorised disposable test database.
- Map current symbols, repositories, routes, screens and tests to the V5 requirements.
- Classify each capability as reusable, incomplete, missing or blocked, with evidence.
- Confirm test commands and environment requirements.
- Propose ESLint and CI enforcement for the secure-coding policy.

### Out of scope

- Business feature implementation.
- Editing or creating database migrations.
- Installing or updating dependencies before approval.
- Changing authentication, authorisation, RLS, consent, retention or PII handling.
- Updating V4 implementation plans.

## 4. Files and symbols

| Action | Path | Purpose |
|---|---|---|
| Inspect | `package.json`, `package-lock.json`, `.nvmrc`, `toolchain.json` | Confirm exact toolchain and scripts. |
| Inspect | `tools/verify_toolchain.mjs`, `tools/toolchain-contract.mjs` | Confirm pin enforcement. |
| Inspect | `migrations/`, `packages/db/src/migrate.ts`, migration runner/executor | Confirm migration naming and registry. |
| Inspect | `packages/domain/src/`, `packages/contracts/src/`, `packages/db/src/` | Map existing domain, contracts and persistence. |
| Inspect | `apps/api/src/`, `apps/workspace/src/` | Map current transport and interface. |
| Inspect | `features/`, `tests/`, package test scripts | Map existing automated evidence. |
| Change after approval | ESLint configuration, root scripts, lockfile and CI workflow | Add enforceable no-`any` lint gate. |
| Change | `Implementation/V5/REPOSITORY_BASELINE.md`, `TRACEABILITY_MATRIX.md` | Record verified findings. |

## 5. Required checks

Run the available safe checks:

```bash
node --version
npm --version
npm run verify:toolchain
npm run typecheck:v4
npm run verify:arch
npm run test:unit
npm run verify:trace
```

Run database checks only against an approved disposable test database:

```bash
npm run db:test:start
npm run test:db:migrations
npm run db:test:stop
```

Do not run `db:migrate` against a developer or production database. Do not infer applied migration state from filenames.

## 6. ESLint proposal

The supplied repository has no ESLint dependency, configuration or lint script. Propose a pinned ESLint version compatible with Node `26.7.0`, plus the TypeScript ESLint parser/plugin. Enforce at least `@typescript-eslint/no-explicit-any: error`. Add a root `lint` script and a CI step after approval. Consider type-aware unsafe-operation rules only after checking existing code and false-positive cost.

Adding ESLint packages changes dependencies and the lockfile. This is an **ask-first** action. Present exact package names, versions and the intended configuration. Wait for approval before installation or CI modification.

## 7. Acceptance gate

- The actual repository revision and baseline are recorded.
- Toolchain verification passes or its exact failure is reported.
- Existing source-tree and capability mapping is supported by inspected files and test evidence.
- Migration numbering and applied state are understood. The duplicate `0022` prefix is resolved by the actual migration registry, not by renaming files.
- Test commands and required environment variables are documented.
- Traceability rows identify current implementation status without treating schema presence as feature completion.
- ESLint enforcement is either approved and implemented with CI evidence, or remains clearly marked as blocked pending owner approval. Do not claim no-`any` is enforced until the lint gate runs in CI.
- No application feature code or migration has been changed.

## 8. Stop conditions

Stop if the disposable database is unavailable, the migration registry cannot establish applied state, the toolchain does not match, the baseline archive differs materially from the checkout, or any dependency/CI/security change lacks approval.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
