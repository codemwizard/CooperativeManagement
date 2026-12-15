# V5 Process and CI Implementation Status

**Date:** 15 December 2026
**Work branch:** `codex/phase2/process-ci-routing`
**Scope:** EN-CI implementation of `PROCESS_AND_CI_REMEDIATION_PLAN.md`
**Status:** Local implementation and process gate verified. No hosted CI, GitHub ruleset, CODEOWNERS approval, owner adoption, durable-store approval, or V5 product acceptance is claimed.

## Work package status

| Item | Status | Evidence / remaining work |
| --- | --- | --- |
| EN-CI-00: adopt and integrate governance | **Blocked on owner/platform decisions; partial local integration** | The plan and governance model are present and linked here. README/sequence/template/WP-card links are in place. Owner adoption, approved durable evidence store/access/retention, and the authority who may approve routing remain outstanding. |
| EN-CI-01: characterization and red tests | **Implemented locally** | Routing, ambiguous-selection, active-phase fail-closed, manifest order/failure, evidence capture/redaction, and workflow-routing contracts were written before implementation and observed failing. See `tests/tooling/phase_routing.test.ts` and `tests/tooling/ci_manifests.test.ts`. |
| EN-CI-02: classifier | **Implemented locally** | `tools/ci/phase-routing-manifest.json`, `tools/ci/phase-routing.mjs`, and `tools/ci/classify_phase_route.mjs` implement event-aware routing and PR summary output. Positive/negative cases are in the tests. |
| EN-CI-03: gate manifests and closure audit | **Partially implemented** | Versioned manifests and `tools/ci/gate-runner.mjs` are present. Phase 1 closure verifiers are excluded from later-phase regression. The source inventory and gate list still require independent review and approval; per-WP V5 product gate manifests are not implemented. |
| EN-CI-04: workflow routing | **Implemented locally; hosted enforcement pending** | `.github/workflows/ci.yml` now runs the classifier first, gates Phase 1 closure to Phase 1 heads, and routes the process branch to its own job. Protected-branch rules, required-check configuration, and CODEOWNERS identities require repository-owner/admin action and hosted verification. |
| EN-CI-05A: routing/process foundation | **Prior local process gate passed; CI regression fix is in progress** | Commit `eb77cfe` passed `npm run verify:phase2:process` locally. Hosted CI on that commit found that the fresh Phase 1 regression database was never explicitly migrated before PostgreSQL integration tests. The manifest now has an explicit safe `db:migrate:test` command between migration-runner tests and DB integrations; the full process gate must be rerun on the fix candidate. |
| EN-CI-05B: V5 inventory/tracker/durable evidence | **Partially implemented locally; WP start gate is not yet executable** | `qa/v5-acceptance-inventory.json` records 99 planned scenarios and makes no implementation/pass claims. Source-to-inventory completeness, evidence format/size policy, isolated V5 Cucumber selection, and fail-closed non-execution are implemented. The plan now names `V5-WP-START`; the disposable preflight exposed that the WP-V5-00 gate manifest and expected-red execution support are still missing. Decision registry/history, durable-store connector/retrieval proof, owner decision, executable product scenario steps, and remaining per-WP product manifests also remain outstanding. |
| EN-CI-06: local verification | **Focused migration fix checks pass; full candidate rerun pending** | The migration/manifest contract tests, migration helper on the local `_test` database, routed PostgreSQL application-role checks (9 tests), workflow/docs checks, and build pass. The broader local `test:db` run has 9 failures in Windows migration-fixture setup; those do not reproduce in the supplied hosted WP1.5 DB run and are separate from the fresh-schema CI failure. The full Phase 0 + Phase 1 regression/process gate must be rerun on the fix candidate. |
| EN-CI-07: hosted governance verification | **Not started** | Requires the feature branch's hosted CI run and repository-administrator access to verify live rulesets, required checks, bypass policy and audit visibility. |

## Explicit pending decisions

1. Owner adoption of the draft process plan and designation of the approving governance owner.
2. Active-phase selection and approval reference for protected `main`/`master` routing. The checked-in manifest intentionally says `PENDING_OWNER_APPROVAL`; classifier tests prove protected pushes fail closed until it is resolved.
3. Product Owner selection of durable evidence storage, access/reviewer permissions, retention/deletion/legal-hold policy, and recovery expectations.
4. Repository CODEOWNERS identities, required status checks, rulesets, bypass policy, and administrative verification.
5. A product WP-specific acceptance manifest and executable V5 Cucumber inventory before any V5 WP gate can claim acceptance. The inventory currently has 99 planning scenarios; none is marked implemented.

This status file is a progress record, not owner approval or a gate acceptance record. Update it only with evidence-backed changes; do not infer hosted or product acceptance from local contract test results.
