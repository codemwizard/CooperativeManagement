# WP-V5-00 implementation closeout

**Candidate status:** Development exit accepted by owner direction after an independent follow-up review passed for local foundation closeout. The branch is ready to push; the hosted start check runs on push. This does not approve downstream product behavior or authorize QA/UAT/release.

## Decisions used to keep development moving

No approved architecture-owner or operations decision was available for the integration details below. WP-V5-00 therefore uses common, reversible development defaults and records them for independent review. QA/UAT must replace the environment-specific values and credentials with approved policies.

| Area | Development default | Why this is a fit | Later configuration |
| --- | --- | --- | --- |
| Operational command context | V5 operational writes call `CommandBus.dispatchOperational`; setup, authorization and legacy non-operational commands keep using `dispatch`. Missing project/shared-allocation context fails before the handler and business writes. | Prevents unattributed operational records at the common transaction boundary without inventing context for setup/admin work. | Owner may ratify or revise during review; all V5 operational call sites must follow the approved decision. |
| OpenBao Transit | Test runner launches disposable OpenBao on loopback, mounts Transit, creates AES-256-GCM96 encryption and HMAC keys, pins supported HMAC version 1, and uses a random per-run dev token. The test makes real HTTP encrypt/decrypt and blind-index calls. | Exercises the integration rather than skipping it for missing environment configuration; the keys and token are ephemeral and isolated to development tests. | QA/UAT endpoint, authentication policy, key names, rotation and versions come from approved environment configuration. |
| Evidence storage | Local SeaweedFS S3-compatible endpoint at `http://127.0.0.1:8333`, development bucket `symphony-v5-candidate-evidence`, region `us-east-1`; separately generated owner and CI development identities. | Supports upload/read-back and hash verification during local implementation. | Hosted CI service identity, object retention and access policy require environment approval before QA/UAT. |
| Land eligibility | Keep the PRS 5-hectare contiguous core-site rule configurable in WP-V5-02 policy. Do not put the numeric rule in the shared kernel. | Follows the supplied business requirement while keeping future policy changes out of generic infrastructure. | Formal policy owner confirms threshold, effective date and exception handling before QA/UAT. |

## Evidence identity and gate meaning

`tools/ci/set_v5_dev_evidence_credentials.ps1 -Role ci` loads the locally generated CI development identity into the current PowerShell process. A successful `verify:v5:wp-start` proves only that the local process can retrieve and validate the accepted expected-red pointer and evaluate start readiness. Expected-red evidence is a start-gate artifact; it is not green WP exit evidence.

This local command does not execute as a repository-hosted workflow on the candidate branch, does not receive a hosted CI check identity, and does not publish a candidate-bound green exit bundle. Therefore it cannot be described as a hosted gate or a green exit. The development credentials are intentionally useful for local implementation; they do not impersonate hosted CI. GitHub runners cannot reach the workstation's loopback SeaweedFS service, so the WP manifest also carries a commit-pinned snapshot of the accepted expected-red pointer and its three referenced files. Hosted CI validates every byte count and SHA-256 against the accepted manifest; local runs continue to retrieve the evidence from SeaweedFS.

## Scope and handoff

WP-V5-00 implements reusable tenant and command boundary contracts. AT-004 exercises the real shared `CommandBus.dispatchOperational` boundary and proves the no-context rejection. The production Activity domain/API and its successful project-context behavior belong to WP-V5-03. Project/site/area and configurable land eligibility behavior belong to WP-V5-02. Other DOM product behaviors remain assigned by `qa/wp-v5-00-scope-reconciliation.json`. The local foundation exit is accepted for development; downstream product acceptance remains with its owning WPs.

## Independent review disposition

The independent follow-up assessment passed for local foundation closeout. The owner directed WP-V5-00 development closeout after that assessment. The hosted WP-start check remains to run when the branch is pushed. Provisional defaults remain limited to development; QA/UAT policy and release decisions remain outstanding.
