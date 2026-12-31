# WP-V5-05 runtime implementation validation

Status: original implementation candidate `120ac20e137d3ce065b9c472695e9d798230e7a8` (tree `f1adc298b7e938a8f9667a6bfb4fea44bd4d5513`) passed local runtime validation. Hosted CI later exposed an evidence-store environment gap; its workflow correction is being prepared on the feature branch and is not yet frozen as a new candidate. Formal development exit remains pending exact-candidate review and hosted CI evidence.

## Implemented runtime slices

- AT-080: evidence-bound governance approval and versioned policy activation.
- AT-045: company signing mandates with amount, scope, expiry and authorization outcome.
- AT-069 and AT-046: company-specific authority and separation from cooperative authority.
- AT-044: beneficial-owner access by purpose and field, with denied and allowed access audit events.
- AT-067 and AT-068: original audio persistence, server-side queued processing, immutable transcript and translation versions, evidence-authorized exact-version review, and candidate decision creation without automatic policy activation.

The audio test processor is explicitly synthetic. The production runtime records `provider_unselected` and fails processing safely until a provider adapter is approved and configured. This implementation does not claim provider selection, data residency, retention approval, accuracy, or pricing.

## Verification performed

- WP-V5-05 executable Cucumber selection against the local isolated PostgreSQL test database and SeaweedFS: **7 scenarios, 42 steps passed; 0 skipped**.
- Focused audio Cucumber selection: **2 scenarios, 12 steps passed; 0 skipped**.
- `npm run test:db:isolated`: **21 test files passed, 1 skipped; 117 tests passed, 6 skipped**. This includes actual restricted `symphony_app` tenant RLS and privilege checks for WP-V5-05 tables.
- `npm run test:phase-routing`: **4 test files, 51 tests passed**.
- `npm run typecheck --workspace @symphony/api`: **passed**.
- `npm run verify:v5:reconciliation-bootstrap`: **passed**.
- `npm run verify:v5:wp05-scope`: **passed**.
- `npm run verify:v5:runner-wiring`: **passed**.
- `npm run verify:v5:inventory`: **passed; 103 scenarios accounted for**.
- `npm run verify:process-docs`: **passed**.
- `npm run verify:ci-manifests`: **passed**.

The accepted AT-080 test-only expected-red evidence remains pinned to its pre-implementation candidate and hosted snapshot. It records the required start gate and is not replaced by the later green runtime result.

## Remaining process steps

1. Independent Architecture and QA review of the runtime diff and recorded test evidence.
2. Candidate freeze and owner exit decision under the WP-V5 phase governance process.
3. Update the implementation status and exit evidence only after those records are complete.

No GitHub push has been performed.

## Hosted CI evidence-store remediation

The retained hosted CI artifact at `CI-Results/Remediation/wp-v5-05_CI-Fail-2` records test-only candidate `b3e4a26cff3ad5bec4a3d02abbdf73b6a0a88f2f` against base `dc6a81202e4141dc090d2f5296248583c71548be`: five of seven WP-V5-05 scenarios passed; AT-067 and AT-068 received HTTP 503 on original-audio upload. The hosted `v5-wp-start` job had PostgreSQL but no configured S3-compatible evidence store. The API therefore rejected the object-store upload before creating either audio job.

The CI workflow now starts an ephemeral SeaweedFS S3 service with a test-only candidate bucket and credentials, waits for a signed bucket check, and seeds the accepted expected-red snapshot before the WP start gate. The seeding step validates the local fixture against its manifest and reads every uploaded object back through the S3 client. This service is isolated to the GitHub Actions job; it does not provision a UAT, QA or staging bucket.

The next hosted artifact at `CI-Results/wp-v5-05-CI-Fail-3` confirms that SeaweedFS is reachable but the fresh bucket lacks the accepted WP05 expected-red pointer; the gate stopped on S3 `GET 404` before starting runtime acceptance. The new seed step addresses this by restoring the manifest-pinned expected-red objects into the ephemeral bucket with read-after-write hash verification. A follow-up artifact at `CI-Results/wp-v5-05_SeaweedFS-Fail` then failed in TypeScript compilation (`TS7016`) because the test imported the new `.mjs` module without a declaration. The adjacent `.d.mts` declaration now supplies the module contract; local typecheck and process tests pass. `CI-Results/wp-v5-05-CI-Fail-5` passed Phase 0 but failed the Phase 1 API suite when WP5.3 teardown observed one PostgreSQL session immediately after pool shutdown. Teardown now polls for graceful closure for up to five seconds and still fails without terminating a persistent client. The full local API suite passes with this change. Hosted verification of the current candidate remains required; do not mark WP-V5-05 exit accepted from local checks alone.

Future persistent UAT/QA and staging object-store setup is tracked separately in [the UAT/QA-to-Staging Readiness Register](../../../SYMPHONY_V5-Implementation-Plan/Implementation/V5/UAT_QA_TO_STAGING_READINESS_REGISTER.md). It is not a new acceptance scenario or a CF-EG item.
