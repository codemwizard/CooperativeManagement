# WP-V5-01 controlled re-entry R001 scope and test record

**Status:** ACCEPTED (with approved Option 1 process exception)
**Authorization:** Recorded Product Owner disposition in `docs/agent-bootstrap/v5-reconciliation/OWNER-DISPOSITION-REQUEST.md`  
**Prior accepted exit:** WP-V5-01 candidate `cb8187c5fac267f69f7aa2fce35408f8ab3682dc`; original exit/review evidence is retained unchanged.  
**R001 frozen candidate & exit:** Candidate `eafd797d4d54c1a816d0496d7d2bd00e4b28020a`; independent review in `evidence/v5/wp-v5-01/re-entry/r001/review-record.md`; owner exit decision in `evidence/v5/wp-v5-01/re-entry/r001/exit-decision.md`.
**Active baseline:** feature branch `feature/phase2/wp-v5-01-controlled-reentry`, base commit `e7b5bf420877985683ff3a04587420a220b07034`.

## Scope

R001 adds AT-084 and AT-085 as post-exit acceptance work. It does not rewrite prior WP01 evidence or the original 21-scenario gate selection. AT-084 remains primary WP-V5-01/B01; AT-085 remains primary WP-V5-01/B03. WP-V5-04 evidence assurance is a dependency for the exact evidence-version semantics and is not absorbed into this re-entry.

- **AT-084:** Bind an authenticated account to an existing tenant-local person/member profile. Enforce a single active account binding, idempotent retry, explicit unlink/revocation, retained binding history, and rejection of cross-tenant or conflicting profiles. Provisioning must not create another member/person/profile, enterprise, or tenant.
- **AT-085:** Record person-enterprise authority with role, effective interval, revocation history, and exact evidence-version reference. Evaluate by requested role and evaluation time. Future, expired, revoked, disputed, unsupported, or conflicting authority fails closed. Conflicts return an explicit unresolved result; the repository must not select an arbitrary row.

## Test and evidence sequence

1. Add canonical PRS rows and B01/B03 Gherkin scenarios; map them to the existing identity step-definition module.
2. Run Cucumber mapping dry-run to confirm both scenarios are bound and behavior is skipped.
3. Run the R001 test-only expected-red for AT-084. Its required behavior failure is the missing account-binding endpoint (HTTP 404 versus required 201), not infrastructure failure. Store report, result, summary and pointer under the R001-only SeaweedFS/local artifact namespaces.
4. Freeze accepted expected-red metadata in the R001 manifest. Do not change existing WP01 gate manifest or historic expected-red pointers.
5. Implement account binding/revocation and effective-dated evidence-backed authority using migrations/API/repository changes, then run focused unit/PostgreSQL tests and AT-084/085 Cucumber acceptance.
6. Run the existing WP01 regression set and broader process/CI checks. Freeze the candidate, obtain an independent architecture/QA review, then record a separate owner exit decision and R001 closeout.

## Test model and risks

Tests must cover tenant isolation, duplicate binding/retry, unlink/rebind history, role/time boundaries, evidence-version tenant consistency, unsupported/disputed evidence, revocation, and conflicting active authority. Migration replay and RLS must preserve existing historical rows. The exact evidence-version relationship must use the canonical evidence tables and not a parallel evidence store. No WP-V5-05 implementation begins before accepted WP01 and WP04 predecessor re-entry exits.

## Explicit boundary

At authorization time, this record defined the scoped re-entry route and test-first work. R001 is now accepted: AT-084/085 are implemented and executable in the active inventory, with independent review and the owner exit decision recorded in the R001 evidence namespace. The implementation author did not act as the independent reviewer. No push is authorized.

## R001 progress and stop register

- The AT-084 test-only expected-red passed with the declared HTTP 404-versus-201 assertion. Its report, result, summary and pointer are retained in the R001 SeaweedFS namespace and verified on read-back.
- The Cucumber R001 run passed both AT-084 and AT-085 after implementation.
- API typecheck, domain authority unit tests, focused identity PostgreSQL integration, migration replay/full DB gate, WP01 legacy scope, runner wiring, inventory, process-doc and CI-manifest checks passed.
- **Process deviation (Option 1 Approved):** the dedicated `verify:v5:reentry-start` gate was skipped before implementation and is recorded as **not passed**. On 2026-12-29, the Product Owner approved Option 1 (R001 process exception) based on independent Architecture & QA verification of `eafd797d4d54c1a816d0496d7d2bd00e4b28020a` (`evidence/v5/wp-v5-01/re-entry/r001/review-record.md`).
- **Independent review & exit:** Completed by Independent Architecture & QA Reviewer (Antigravity review session, distinct from implementation author `codemwizard`). R001 exit is recorded as `ACCEPTED` in `evidence/v5/wp-v5-01/re-entry/r001/exit-decision.md`.
