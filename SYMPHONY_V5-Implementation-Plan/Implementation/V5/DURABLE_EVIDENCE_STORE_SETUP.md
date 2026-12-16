# V5 Development Evidence Store Setup

**Status:** Development-only setup using the installed SeaweedFS service.
**Local service:** SeaweedFS 4.58, Windows amd64, `C:\Workspace\GitHub\EvidenceStore\bin\weed.exe`.
**Scope:** Local development and synthetic candidate evidence only. Production/UAT durability, backup, reviewer identity, Object Lock and retention are outside this development gate.

## Recommendation

Use the installed SeaweedFS `server` mode as a local S3-compatible development service. It starts a small single-process development stack with explicit local volume sizing, binds to loopback and keeps its data under the ignored `.local-evidence-store/` directory. The setup creates the two development buckets. The local development workflow uploads and reads evidence back immediately to verify its SHA-256 digest. GitHub-hosted runners cannot reach this workstation's `127.0.0.1`; hosted evidence capture can be connected later without making production/UAT storage a current development prerequisite.

This is the best fit for the stated development setup because the service is already installed and the evidence remains local to the developer. It is intentionally temporary development storage; loss of its local data is acceptable during this phase. Do not describe these objects as production/UAT evidence.

SeaweedFS documents S3 credentials with bucket-level permissions and cautions that environment-variable credentials are global administrator credentials, so use dedicated IAM identities and policy files for runtime access. Avoid object-scoped `Write:bucket/*` policies: the published advisory describes a bucket-configuration permission issue for this policy form on affected releases. Validate the installed 4.58 policy behavior with negative permission tests before issuing CI credentials. [SeaweedFS S3 Credentials](https://github-wiki-see.page/m/seaweedfs/SeaweedFS/wiki/S3-Credentials) · [Security advisory GHSA-8rrx-349w-6396](https://github.com/seaweedfs/seaweedfs/security/advisories/GHSA-8rrx-349w-6396)

## Proposed layout

Use two local buckets to separate work-in-progress evidence from owner-reviewed development snapshots:

| Bucket | Contents | CI access | Owner access |
| --- | --- | --- | --- |
| `symphony-v5-candidate-evidence` | Run-scoped synthetic outputs, manifests, and checksums | Read/list/write for local development capture | Full local management and review |
| `symphony-v5-accepted-evidence` | Development snapshots explicitly reviewed by the owner | No access by the CI identity | Full local management and review |

Use object keys such as `runs/<workflow-run-id>/<commit-sha>/<artifact-name>` in the candidate bucket, and `accepted/<work-package>/<approval-id>/<artifact-name>` in the accepted bucket. Record SHA-256 digests in a manifest alongside each upload. Do not put credentials or other secrets in evidence objects.

No Object Lock, versioning, backup, restore drill or production retention policy is required for this local development store. Those can be designed when a production/UAT evidence destination is selected.

## Service and network setup

1. For development, run SeaweedFS under the interactive developer account and keep its data in the ignored `.local-evidence-store/` directory. Keep every endpoint bound to `127.0.0.1`; do not expose the S3, filer, master, or admin interfaces to the network.
2. Use a dedicated S3 configuration file for IAM users and bucket policies. Protect it with Windows ACLs so only the service account and the owner/admin group can read or modify it. Do not use `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` as the SeaweedFS server's admin configuration; SeaweedFS documents those environment settings as global administrator credentials.
3. Run the development gate from the same workstation as SeaweedFS using the local CI identity. A GitHub-hosted runner cannot use this loopback-only service. Connecting a hosted CI job requires a development runner with a private path to SeaweedFS; this is optional follow-up infrastructure and does not block local implementation or acceptance of the test-only gate.
4. Provision and test the buckets using an owner/admin identity, then remove that identity from runner environment variables and job configuration.

The repository setup script uses the development command and flags exposed by the installed SeaweedFS 4.58 binary. It generates separate local owner and CI credentials and writes them only beneath the git-ignored local data directory.

```powershell
npm run setup:v5:dev-evidence-store
. .\tools\ci\set_v5_dev_evidence_credentials.ps1 -Role ci
```

The setup script is idempotent for an existing local credential/config pair. It does not overwrite a running service on port 8333. If a listener already exists, verify that it is the intended development instance before using it.

## Credential roles

Use separate random credentials and never reuse the same access key or secret across roles.

| Identity | Where stored | Permissions |
| --- | --- | --- |
| Owner/admin | `.local-evidence-store/credentials.json`, ignored by Git and ACL-restricted to the interactive development user and service execution identity | Local bucket/config administration and access to both development buckets |
| CI writer | Same local credential file; load with `set_v5_dev_evidence_credentials.ps1 -Role ci` | Read/list/write only the development candidate bucket; no access to accepted development bucket or administration |

Do not copy local credentials into GitHub Actions secrets or commit them. This is the credential source for local development only. A later hosted runner will need its own protected secret configuration and network path, but that is not a production/UAT approval gate for the current work.

### Secret generation

The setup script generates separate 48-byte cryptographic secrets for owner and CI identities, writes the SeaweedFS S3 config and local credential file under `.local-evidence-store/`, and applies a Windows ACL for the current user. The directory is excluded from Git. The secrets are not printed.

The generated JSON files are credentials/configuration and must stay inside the ignored local directory. Do not paste secrets into chat, shell command arguments, workflow YAML, tracked repository files, logs, or screenshots.

## CI integration and verification gate

The development adapter uses standard S3 request signing against the local endpoint. `npm run v5:evidence:put -- <file> <evidence/v5/wp-v5-xx/key>` uploads a text/JSON evidence file and SHA-256 manifest, retrieves both with the same local CI identity, and verifies byte integrity. `npm run v5:evidence:get -- <evidence-key> <output-file>` retrieves and verifies the object later.

Once a WP manifest is marked `READY_FOR_EXPECTED_RED` and its test steps are executable, run the local start gate and expected-red capture from the same PowerShell session:

```powershell
. .\tools\ci\set_v5_dev_evidence_credentials.ps1 -Role ci
npm run verify:v5:wp-start -- WP-V5-00
npm run run:v5:expected-red -- WP-V5-00
```

The expected-red runner invokes the finalizer after the Cucumber command returns, uploads the structured result and pointer, reads them back, verifies their digests, and exits nonzero unless the declared assertion failed as expected. WP-V5-00's test-only expected-red result is accepted and its evidence pointer is recorded in the manifest; its shared command-bus guard is now implemented and the real Activity command/API remains WP-V5-03 work.

For the local development path, the start-gate preflight verifies the candidate bucket is reachable with the loaded CI identity. Before using a development upload, verify:

- CI can upload, list, and retrieve its candidate evidence and the downloaded digest matches.
- CI is denied access to the owner-only accepted bucket and to administration.
- The owner identity can retrieve development evidence from either bucket.
- The service endpoint listens only on loopback.

The start gate requires the local development CI credentials and a reachable candidate bucket. It does not require reviewer retrieval, backup, retention, or production/UAT infrastructure. Production/UAT evidence storage remains a later deployment decision.
