# UAT/QA-to-Staging Readiness Register

**Status:** Working checklist proposal. It is not a release gate until the Product Owner or delegated release authority adopts it.
**Updated:** 31 December 2026
**Scope:** Environment and operational readiness tasks after implementation QA and before promotion to Staging. Product requirements and WP acceptance remain governed by their existing PRS, WP cards, QA features and carry-forward register.

This register tracks persistent environment setup and promotion evidence. It does not provision infrastructure or imply that a bucket, access policy, retention rule or residency decision has been approved.

## Current CI prerequisite

The WP-V5 CI job now starts an ephemeral SeaweedFS S3 service with test-only credentials, checks the bucket, and seeds its accepted expected-red snapshot after manifest/hash validation. Hosted rerun remains pending. This service is scoped to one GitHub Actions job and is not a UAT, QA or Staging object store. See [WP-V5-05 runtime validation](../../../evidence/v5/wp-v5-05/runtime-validation.md).

## Known effects from remediation

These findings are retained so later environment setup and promotion work can account for them. CI-only findings are labelled as such; they are not evidence that the production runtime has the same defect.

| Finding | Observed effect | Relevance to UAT/QA, Staging or production | Carry-forward control |
|---|---|---|---|
| Object-store service and credentials must be explicit | In `CI-Results/Remediation/wp-v5-05_CI-Fail-2`, audio upload returned HTTP 503 because the CI job had no S3-compatible service. | **Direct runtime risk.** A missing endpoint, network route, bucket, or usable identity can block original evidence/audio persistence in any environment. | Close `ENV-STORE-01`, `02` and `04` with environment-specific endpoint and bucket references, secret-manager references, least-privilege app-role PUT/GET and a successful application-level readback. Do not rely on developer `.env` files being present in hosted environments. |
| Fresh object stores start empty | In `CI-Results/wp-v5-05-CI-Fail-3`, SeaweedFS was reachable but the accepted expected-red pointer GET returned 404 because the per-job bucket had not been seeded. | **Bootstrap/promotion risk where evidence is imported or restored.** The accepted expected-red fixture is a CI pre-implementation artifact; UAT/QA/production must not depend on that fixture for normal runtime. | For every environment evidence import, restore or promotion, declare the required object inventory and pointer/manifests, seed or restore them through the approved process, then verify exact keys, sizes and digests before declaring readiness. Keep this distinct from normal user-upload acceptance in `ENV-STORE-04`. |
| JavaScript CI tooling needs a TypeScript contract when imported by TS tests | `CI-Results/wp-v5-05_SeaweedFS-Fail` stopped in compilation with `TS7016` for the new `.mjs` evidence seeder; an adjacent declaration fixed the typecheck. | **Build/promotion pipeline risk, not a runtime failure.** A candidate can fail before packaging or deployment if test/tooling imports lack declarations. | `ENV-PIPELINE-01` requires the exact candidate's complete CI, TypeScript typecheck and production build to pass before Staging promotion. Keep `.mjs` declarations beside modules imported from TypeScript. |
| PostgreSQL teardown can be observed before session closure completes | `CI-Results/wp-v5-05-CI-Fail-5` failed the Phase 1 API suite when WP5.3 test teardown checked `pg_stat_activity` immediately after closing pools and saw one session. The test now allows up to five seconds for graceful closure and still fails on a persistent session; it never terminates clients. | **Observed in the test harness only.** This is not evidence of a production connection leak. A real leak or incomplete shutdown could affect rollout, connection capacity or recovery. | `ENV-DB-01` requires a deployment shutdown/drain check using the same pool-close lifecycle: stop accepting work, close API/database pools gracefully, observe connections return to baseline, and fail on persistent sessions without force-terminating clients. Include the API integration suite in candidate CI. |

## Open readiness tasks

| ID | Task | Required evidence to close | Owner | Due | Status |
|---|---|---|---|---|---|
| ENV-STORE-01 | Select and provision separate persistent evidence-store endpoints and buckets for UAT/QA and Staging. Record region/residency, encryption, network access and environment separation. | Approved environment decision; endpoint and bucket identifiers; successful service health and signed app-role upload/readback. Do not record credentials. | Platform/Infrastructure owner to be assigned | Before first UAT/QA run | OPEN |
| ENV-STORE-02 | Create environment-specific least-privilege service identities and secret-management/rotation procedures. | Role-to-action matrix; secret-store references; rotation owner and procedure; confirmation that credentials are absent from source and artifacts. | Security and Platform owners to be assigned | Before first UAT/QA run | OPEN |
| ENV-STORE-03 | Approve retention, deletion, backup and recovery behavior for UAT/QA and Staging evidence. | Owner-approved retention and disposition rules; backup/restore evidence; reviewer retrieval check for retained evidence. | Product, Security and Data Governance owners to be assigned | Before Staging promotion | OPEN |
| ENV-STORE-04 | Run the application-level object-store acceptance check in each persistent target environment. | Exact candidate SHA; successful original-object PUT/GET and digest verification; restricted app identity; failure-path result; sanitized logs and evidence pointer. | QA and Platform owners to be assigned | Before Staging promotion | OPEN |
| ENV-PIPELINE-01 | Run the full candidate CI, TypeScript typecheck and production build before Staging promotion; confirm JavaScript tooling imported from TypeScript has declarations. | Exact candidate SHA; required CI jobs green; saved typecheck/build results; no bypassed or skipped required gate. | CI and QA owners to be assigned | Before Staging promotion | OPEN |
| ENV-DB-01 | Verify graceful API/database pool shutdown and connection drain in the Staging deployment path; retain the Phase 1 API integration suite as a candidate gate. | Exact candidate SHA; shutdown/drain result showing active connections return to baseline; API suite result; evidence that persistent connections fail readiness without forced termination. | Platform and QA owners to be assigned | Before Staging promotion; repeat during production rollout rehearsal | OPEN |
| ENV-STORE-05 | For any evidence import, restore or promotion, inventory and initialize required objects and pointers before making the environment available. | Approved object inventory and source manifest; exact keys, byte counts and SHA-256 checks; authorized restore/import record; successful retrieval from the target environment. | Data Governance, QA and Platform owners to be assigned | Before each import/restore and before Staging promotion when applicable | OPEN |
| ENV-PROMOTE-01 | Record the Staging promotion decision against one exact candidate after required QA and environment tasks pass. | Candidate SHA, environment configuration reference, completed readiness rows, rollback contact/step and Product Owner or delegated release-authority disposition. | Product Owner or delegated release authority | At Staging promotion | OPEN |

## Promotion rule proposal

Do not use the ephemeral CI bucket as a substitute for a persistent UAT/QA or Staging store. Keep persistent environment provisioning blocked until the accountable owners approve the location, access, retention and recovery decisions. Once this checklist is adopted, Staging promotion should require the applicable rows above to be closed with candidate-bound evidence.

