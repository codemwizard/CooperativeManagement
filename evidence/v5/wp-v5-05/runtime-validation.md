# WP-V5-05 runtime implementation validation

Status: feature candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` (tree `406a55393346697ee3052f965efbfd3f037275ed`) passed hosted CI run `52878360961`. WP-V5-START selected the implementation path, verified the accepted expected-red pointer, and all seven WP-V5-05 primary scenarios passed. Exact-candidate independent review and the Product Owner exit decision remain pending.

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

1. Independent Architecture and QA review of candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` and the bound hosted CI evidence.
2. Product Owner exit decision against that exact candidate after independent review.
3. Update the implementation status and exit evidence to the recorded decision, then release WP-V5-06 to its own start gate.

The owner-pushed feature candidate and hosted CI evidence are recorded below; no push was performed by this agent.

## Hosted CI evidence-store remediation

The retained hosted CI artifact at `CI-Results/Remediation/wp-v5-05_CI-Fail-2` records test-only candidate `b3e4a26cff3ad5bec4a3d02abbdf73b6a0a88f2f` against base `dc6a81202e4141dc090d2f5296248583c71548be`: five of seven WP-V5-05 scenarios passed; AT-067 and AT-068 received HTTP 503 on original-audio upload. The hosted `v5-wp-start` job had PostgreSQL but no configured S3-compatible evidence store. The API therefore rejected the object-store upload before creating either audio job.

The CI workflow now starts an ephemeral SeaweedFS S3 service with a test-only candidate bucket and credentials, waits for a signed bucket check, and seeds the accepted expected-red snapshot before the WP start gate. The seeding step validates the local fixture against its manifest and reads every uploaded object back through the S3 client. This service is isolated to the GitHub Actions job; it does not provision a UAT, QA or staging bucket.

The hosted failures and corrections are recorded in `CI-Results/wp-v5-05-CI-Fail-3`, `CI-Results/wp-v5-05_SeaweedFS-Fail` and `CI-Results/wp-v5-05-CI-Fail-5`: missing expected-red objects in the fresh bucket, a missing TypeScript declaration, and a PostgreSQL test teardown timing race. The workflow now selects `V5_WP_ID` before seeding; the seeder verifies its snapshot and performs read-after-write checks. The passing hosted artifact at `CI-Results/wp-v5-05_CI-Pass` records run `52878360961`, an implementation-ready start gate, the verified expected-red pointer, and 7/7 WP-V5-05 scenarios passed (42/42 steps); Phase 0 and all 15 Phase 1 regression commands passed. The feature candidate supplied by the Product Owner is `3c49c409985bef4a0f6e22b3f1e2853a50adf979`; the run artifact metadata records workflow head `c67e94001005fb4973aff17b96c4de900331ee9c`. Both are preserved in the exit evidence manifest for reviewer verification. Do not mark exit accepted before exact-candidate independent review and the owner decision.

Future persistent UAT/QA and staging object-store setup is tracked separately in [the UAT/QA-to-Staging Readiness Register](../../../SYMPHONY_V5-Implementation-Plan/Implementation/V5/UAT_QA_TO_STAGING_READINESS_REGISTER.md). It is not a new acceptance scenario or a CF-EG item.
