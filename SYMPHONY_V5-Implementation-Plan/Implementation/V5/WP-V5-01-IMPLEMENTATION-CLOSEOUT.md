# WP-V5-01 implementation closeout

**Historical candidate:** `46376ef23cc9488a4656550e06284d56cfa1dbaa`
**Historical disposition:** Development exit accepted; hosted CI pass was owner-reported without a run ID or artifact URL.
**Current evidence candidate:** `cb8187c5fac267f69f7aa2fce35408f8ab3682dc` (hosted CI verified on `7e1608c4f2f3f9bf380548087b2816fcd3cae254`; branch HEAD `c85ec99f95826a8dfdb1bb51934168eacfe71aec`)
**Current disposition:** **DEVELOPMENT EXIT ACCEPTED** — independent review (`evidence/v5/wp-v5-01/review/review-record.md`) and owner exit decision (`evidence/v5/wp-v5-01/candidate/exit-decision.md`, signed by Mwiza) are complete.
**Scope:** WP-V5-01 primary acceptance scope and explicitly accepted support scenarios.  
**Next serial work package:** WP-V5-02 — Sites, land authority and project geography (predecessor dependency cleared).

This closeout records development completion only. It does not approve the draft BRD/PRS/SDD, live provider configuration, QA/UAT, pilot or release.

The required exit record sequence and evidence contents are governed by [WP Exit Evidence and Closeout Process](WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md). See the candidate-specific evidence records linked below; an owner-reported CI result without a run/artifact pointer remains provisional evidence.

The candidate-bound manifest is [exit-evidence-manifest.json](../../../../../evidence/v5/wp-v5-01/manifest/exit-evidence-manifest.json) (SHA-256 `d9490262b887d06a3fe86ac312b2403ed45838ab9cd06db4dccc7f9c5b4f044a`). It indexes 16 sanitized artifacts (393,296 bytes) uploaded to the SeaweedFS development candidate bucket and individually read back with SHA-256 verification. The manifest was also uploaded and read back. The local selected `phase2-post-merge` gate passed on this candidate. This development bucket has not been recorded as the owner-approved accepted-evidence retention arrangement, and independent reviewer retrieval has not been verified.

The current candidate has not been pushed, so hosted CI has not run on it. The independent review noted in the historical closeout is for `2829dd6644b4caeb13f690723a1c537f0646a24a`, not the current evidence candidate. No reviewer-authored current-candidate review or owner exit-decision record is present. The current candidate therefore does not yet satisfy the documented formal exit gate.

## Accepted implementation and evidence

- All 21 WP-V5-01 primary acceptance scenarios are executable and passed: 126 steps passed, with zero skipped scenarios.
- Domain unit suite: 265 tests passed. API typecheck passed. Migration gate: 21 tests passed.
- PostgreSQL identity/workflow and project-assignment integration suites passed. The WP1.5 restricted-role regression integration passes all five cases against the configured PostgreSQL test database.
- V5 inventory, WP step-definition, scope reconciliation and expected-red/start-gate contracts pass. The inventory records all 21 scenarios as implemented; the expected-red record remains retained as historical start evidence.
- Independent review passed for implementation candidate `2829dd6644b4caeb13f690723a1c537f0646a24a`. Subsequent commits `3be0c85` and `46376ef` corrected CI inventories/contracts and the cross-phase PostgreSQL regression inventory. Hosted CI passed for the final candidate recorded above.

The workspace artifact directory `CI-Results/CI-Phase2-Errors/WP-V5-01_Fail-2` retains the earlier failed CI evidence and its root cause. The remediation is included in the final candidate; the passing hosted CI result supersedes those failure artifacts. The hosted run identifier and artifact URL were not included in the supplied closeout instruction.

The full local database suite passes through the supported `npm run test:db:isolated` gate: 21 test files passed, one was skipped, with 116 tests passed and six skipped. The focused WP1.5 restricted-role PostgreSQL suite also passed all five cases. Directly invoking the package-level `test:db` script bypasses the repository's local role-bootstrap wrapper and uses the configured `MIGRATION_TEST_DATABASE_URL`; this is not the supported local gate. `test:db:isolated` uses the `.env.local` administrator URL to provision temporary migrator membership for the isolated test database, then cleans it up.

## Scope and remaining approvals

WP-V5-01 owns person and enterprise identity, membership, legal-form onboarding, authority relationships and its accepted project-assignment/workspace/projection scenarios. AT-044 remains supporting coverage owned by WP-V5-05; it is not transferred into WP-V5-01 primary ownership.

The production bank-verification provider remains deliberately unconfigured and fails closed. Legal/policy confirmation, formal specification approval, live-provider approval and QA/UAT/release decisions remain separate activation gates; none blocks the accepted synthetic/configurable development exit.

## Handoff

WP-V5-02 remains next in the mandatory serial order, but its predecessor dependency is not formally cleared by the current evidence candidate until the current candidate's hosted CI, independent review and owner exit record are complete. Before its first product behavior change, reconcile its acceptance inventory and fixtures, retain its test-only expected-red evidence, and pass its own hosted `V5-WP-START` check. No WP-V5-02 product implementation or start-gate pass is claimed by this closeout.
