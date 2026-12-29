# WP-V5-04 start-gate dry-run

**Date:** 22 December 2026  
**Branch:** `codex/phase2/wp-v5-04-evidence-assurance`  
**Disposition:** This record captures the pre-implementation gate dry run. The hosted start-gate pass bundle is now present at `CI-Results/WP-V5-04/wp-v5-04_Startgate-Pass/`. WP-V5-04 implementation has started; AT-017 provenance derivation, AT-018 correction/dispute and structured discrepancy review, AT-020 JSON evidence export and integrity, AT-024 configurable assurance policy, AT-036 multi-source provenance, AT-037 object integrity/custody, and AT-038 signer authority pass against the API and isolated PostgreSQL. This historical dry-run predates AT-039 and AT-040 implementation; only AT-016 remains without passing WP-V5-04 acceptance evidence.

**Historical record notice:** The local and hosted-snapshot checks below describe the pre-implementation start-gate state on 22 December. They are not the current WP status; see [WP-V5-04 implementation closeout status](../WP-V5-04-IMPLEMENTATION-CLOSEOUT.md) and the hosted closeout bundle under `CI-Results/WP-V5-04/WP-V5-04_Closeout_PASS/`.

## Reconciliation

The gate manifest selects ten E01-owned scenarios (AT-016, AT-017, AT-018, AT-020, AT-024, AT-036, AT-037, AT-038, AT-039 and AT-040). The card lists AT-014/015 (WP-V5-01), AT-063/064/066 (WP-V5-07), and AT-082 (WP-V5-08) as six supporting references. CF-EG-09 assigns WP-V5-07 the provider-tenant exchange implementation needed by AT-016; WP-V5-04 retains AT-016 primary acceptance ownership under the PRS trace.

AT-017 alone was mapped to test-only API/PostgreSQL Cucumber support for the expected-red gate. That historical expected-red evidence remains unchanged. AT-017, AT-018, AT-020, AT-024, AT-036, AT-037, AT-038, AT-039 and AT-040 are implemented and executable; AT-016 remains `NOT_IMPLEMENTED` and `NOT_EXECUTABLE` under the WP-V5-04 inventory. WP-V5-07 is assigned the provider-tenant exchange implementation needed to complete AT-016. AT-018 verifies cooperative internal, institution-assigned independent, and external VVB seat kinds separately; independent seats require scoped engagement mandates with independence and conflict declarations.

## Current closeout review routing

AT-016 is an owner-approved closeout exception, recorded in the gate manifest as `DEFERRED_TO_SUCCESSOR_WP` and assigned to WP-V5-07 under CF-EG-09. The CI BDD runner executes the nine executable primary scenarios and emits separate scenario accounting for AT-016; it does not mark AT-016 passed. The exception allows the independent review to proceed. It is not a WP-V5-04 exit approval: the reviewer must explicitly accept or reject the exception, and the owner records the development exit decision afterward. WP-V5-04 remains primary acceptance owner and must reopen AT-016 after WP-V5-07 delivers the provider exchange.

## Dry-run results

| Check | Result | Notes |
|---|---|---|
| `npm run verify:v5:wp04-scope` | PASS | Ten primary and four supporting IDs reconcile; no product implementation is claimed. |
| `npm run verify:v5:inventory` | PASS | All 99 inventory scenarios trace to one owner and requirement. |
| `npm run verify:v5:wp-step-definitions` with `V5_WP_ID=WP-V5-04` | PASS | AT-017 Cucumber binding dry-run resolves with zero undefined steps. Dry-run skips behavior by design. |
| `npm run verify:ci-manifests` | PASS | Existing CI manifests remain valid. |
| `npm run verify:v5:runner-wiring` | PASS | Shared V5 Cucumber wiring passes. |
| `npm run typecheck:v4` | PASS | Type checks passed for domain, contracts, database, testkit, API and workspace. |
| `npm run test:v5:bdd -- WP-V5-04` | BLOCKED as full acceptance | Reports nine scenarios remain not implemented. |
| Direct Cucumber AT-017 diagnostic against configured API and isolated PostgreSQL fixture | EXPECTED PRODUCT FAILURE | Synthetic tenant/user setup and API request completed. `POST /evidence/{id}/derivations` returned 404; the single intended assertion failed because the route/product behavior is absent. |
| Local `V5-WP-START` preflight with CI identity | PASS | All manifest-selected checks passed and SeaweedFS was reachable. |
| `run_v5_expected_red.mjs WP-V5-04` | PASS / `EXPECTED_RED` | Exactly one AT-017 assertion failed with the declared behavior signature and no steps were skipped. Report, result, summary and pointer were uploaded, retrieved, and SHA-256 verified in the candidate bucket. Accepted references are recorded in the gate manifest. |
| Local `verify:v5:wp-start -- WP-V5-04` with accepted evidence | PASS | Retrieved the accepted pointer from SeaweedFS, verified its manifest/hash and confirmed `WP-V5-04 start gate passed; implementation is not started`. |
| Local hosted-snapshot verification path (`GITHUB_ACTIONS=true`) | PASS | Verified `tools/ci/fixtures/v5/wp-v5-04/expected-red` against manifest hashes and confirmed `WP-V5-04 start gate passed; implementation is not started`. This exercised the hosted-snapshot code path locally; it is not a GitHub Actions workflow run. |

The test-only diagnostic command used before implementation was:

```powershell
node --env-file-if-exists=.env.local --env-file-if-exists=.env --import=tsx node_modules/@cucumber/cucumber/bin/cucumber.js --config cucumber.v5.cjs --format progress --tags '@AT-017' --import SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/step-definitions/wp-v5-04-evidence.steps.ts
```

## Historical pre-implementation gate notes

1. The old expected-red references below are immutable evidence of the pre-implementation test-only candidate, not current behavior evidence.
2. Nine primary scenarios still need their own real-boundary step definitions before full WP acceptance.

Accepted evidence reference: base `c9a4a19f9ff4f125ea0b232d838624e7fa1a6728`; test-only working-tree SHA-256 `8b9c81a612af442b9905556673c2c9279bf8032fbbfccda3fd440405f2d81963`; report SHA-256 `0ead5eb461dc385ea4ae2cc3ab74901ee5e2b6b4df625f33d31084a8a087b1c4`; evidence pointer SHA-256 `603984eda473b70659bee4fdd260c306f1ab23ea6b4a91bf110d1a6d92ed1c93`. All evidence objects were retrieved and hash-verified from `symphony-v5-candidate-evidence`. The manifest also configures the four-object hosted snapshot fixture for offline/hosted verifier replay.

The checkers exposed a dry-run quality issue as well: Cucumber reports an undefined scenario in a dry-run using the heading `Undefined scenarios`, while the shared verifier initially searched only for `Undefined steps`. The verifier now rejects both headings. This makes the AT-017 binding result meaningful.
