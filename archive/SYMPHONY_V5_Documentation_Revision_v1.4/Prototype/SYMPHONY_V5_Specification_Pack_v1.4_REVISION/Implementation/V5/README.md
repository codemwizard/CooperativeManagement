# Symphony V5 implementation instructions

## Purpose

This directory turns the V5 BRD, PRS and SDD into executable, reviewable work for AI development agents. It is the V5 implementation authority. The repository-root `AGENTS.md` defines how agents must work.

The V5 documents are evolving discovery documents. They are not treated as formally versioned final specifications. Owner clarifications and decisions must be reflected in the current V5 documents or accompanying addenda. Do not update older implementation plans to make them look current.

## Authority

1. V5 BRD plus owner addenda: business outcomes and business rules.
2. V5 PRS: required product behaviour and acceptance outcomes.
3. V5 SDD: technical design and architecture.
4. This directory: implementation sequencing, work-package boundaries, repository file maps, tests and completion gates.
5. Root `AGENTS.md`: mandatory agent operating rules.

The implementation plan may add execution detail. It must not silently change business or product behaviour. If a conflict appears between the BRD, PRS and SDD, stop and record the exact passages. The product owner resolves business behaviour; the SDD is then updated as needed.

## Reading order for an implementation task

1. Read root `AGENTS.md`.
2. Read the relevant BRD section and applicable addenda.
3. Read the relevant PRS requirements, workflow, invariant and acceptance scenario.
4. Read the relevant SDD domain, command, persistence, API, UI and test sections.
5. Read `IMPLEMENTATION_SEQUENCE.md` and the assigned work-package card.
6. Read `REPOSITORY_BASELINE.md` and `TARGET_SOURCE_TREE.md` for existing file locations.
7. Read the exact existing source files, tests and migration code named by the card.
8. Apply `Implementation-Plan-V4/AI-Secure-Coding-Policy.md` as binding coding policy. Its V4 directory location does not make it optional or make V4 requirements authoritative.

## Current implementation status vocabulary

- **Not started:** no implementation evidence exists.
- **In progress:** some implementation exists, but the acceptance gate is incomplete.
- **Implemented:** required code exists, but the required tests have not all passed.
- **Tested:** required tests passed in the recorded environment.
- **Accepted:** a human reviewed and accepted the work package.
- **Blocked:** work cannot continue without an owner decision, approval, dependency or environment.

Do not infer status from filenames, database tables, UI screens or comments. Record test evidence.

## Documents in this directory

- `REPOSITORY_BASELINE.md` — observed repository snapshot and known gaps.
- `TARGET_SOURCE_TREE.md` — where V5 bounded contexts and layers belong.
- `IMPLEMENTATION_SEQUENCE.md` — SDD increments A–I refined into dependency-aware vertical slices.
- `TRACEABILITY_MATRIX.md` — requirement-to-domain-to-code-to-test mapping.
- `WORK_PACKAGE_TEMPLATE.md` — mandatory structure for executable agent tasks.
- `work-packages/` — initial work-package cards.

## Implementation principles

- Reuse the existing monorepo and tested foundations. Do not create a second V5 source tree.
- Keep V5 domain contexts as directories inside the existing `packages/domain` package initially. Do not create a separate npm package for every bounded context without an approved architecture decision.
- Keep the legacy application isolated during the strangler transition.
- Deliver one vertical slice at a time: data/persistence → domain logic → contracts/API → workspace interface → tests.
- Some enabling work packages may cover only baseline tooling or architecture. They must have their own explicit gate and must not be represented as end-user capability completion.
- Use additive database migrations only after the migration baseline and approval are clear.
- Build pilot-critical capabilities in the dependency order shown in the SDD. The SDD sequence does not by itself assign every increment to a delivery phase. Complete the full Phase 2–9 audit before fixing phase allocation.

## First implementation gate

Start with `work-packages/WP-A01-repository-baseline-and-agent-tooling.md`. It establishes the exact baseline, confirms the migration state with an authorised disposable environment, and proposes lint enforcement. It does not authorise code changes, dependency installation or migrations by itself.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
