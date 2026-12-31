# UAT/QA-to-Staging Readiness Register

**Status:** Working checklist proposal. It is not a release gate until the Product Owner or delegated release authority adopts it.
**Updated:** 30 December 2026
**Scope:** Environment and operational readiness tasks after implementation QA and before promotion to Staging. Product requirements and WP acceptance remain governed by their existing PRS, WP cards, QA features and carry-forward register.

This register tracks persistent environment setup and promotion evidence. It does not provision infrastructure or imply that a bucket, access policy, retention rule or residency decision has been approved.

## Current CI prerequisite

The WP-V5 CI job now starts an ephemeral SeaweedFS S3 service with test-only credentials, checks the bucket, and seeds its accepted expected-red snapshot after manifest/hash validation. Hosted rerun remains pending. This service is scoped to one GitHub Actions job and is not a UAT, QA or Staging object store. See [WP-V5-05 runtime validation](../../../evidence/v5/wp-v5-05/runtime-validation.md).

## Open readiness tasks

| ID | Task | Required evidence to close | Owner | Due | Status |
|---|---|---|---|---|---|
| ENV-STORE-01 | Select and provision separate persistent evidence-store endpoints and buckets for UAT/QA and Staging. Record region/residency, encryption, network access and environment separation. | Approved environment decision; endpoint and bucket identifiers; successful service health and signed app-role upload/readback. Do not record credentials. | Platform/Infrastructure owner to be assigned | Before first UAT/QA run | OPEN |
| ENV-STORE-02 | Create environment-specific least-privilege service identities and secret-management/rotation procedures. | Role-to-action matrix; secret-store references; rotation owner and procedure; confirmation that credentials are absent from source and artifacts. | Security and Platform owners to be assigned | Before first UAT/QA run | OPEN |
| ENV-STORE-03 | Approve retention, deletion, backup and recovery behavior for UAT/QA and Staging evidence. | Owner-approved retention and disposition rules; backup/restore evidence; reviewer retrieval check for retained evidence. | Product, Security and Data Governance owners to be assigned | Before Staging promotion | OPEN |
| ENV-STORE-04 | Run the application-level object-store acceptance check in each persistent target environment. | Exact candidate SHA; successful original-object PUT/GET and digest verification; restricted app identity; failure-path result; sanitized logs and evidence pointer. | QA and Platform owners to be assigned | Before Staging promotion | OPEN |
| ENV-PROMOTE-01 | Record the Staging promotion decision against one exact candidate after required QA and environment tasks pass. | Candidate SHA, environment configuration reference, completed readiness rows, rollback contact/step and Product Owner or delegated release-authority disposition. | Product Owner or delegated release authority | At Staging promotion | OPEN |

## Promotion rule proposal

Do not use the ephemeral CI bucket as a substitute for a persistent UAT/QA or Staging store. Keep persistent environment provisioning blocked until the accountable owners approve the location, access, retention and recovery decisions. Once this checklist is adopted, Staging promotion should require the applicable rows above to be closed with candidate-bound evidence.

