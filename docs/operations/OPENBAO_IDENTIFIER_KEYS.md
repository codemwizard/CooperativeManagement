# OpenBao Transit for identifier encryption and blind indexes

This service stores identifier ciphertext and keyed blind indexes in PostgreSQL. OpenBao Transit holds the cryptographic key material; the application receives only ciphertext and HMAC outputs. The runtime uses separate Transit key names for encryption and blind indexes.

## Provisioning

Run these commands as an OpenBao operator against the intended durable OpenBao cluster. Do not use a root token as the application credential.

```powershell
bao secrets enable transit
bao write -f transit/keys/phase1-identifiers-encryption type=aes256-gcm96
bao write -f transit/keys/phase1-identifiers-hmac type=hmac key_size=32
```

Create a policy scoped to the two keys. The application needs Transit `update` on encrypt, decrypt, and HMAC operations; it does not need to create, rotate, export, or delete keys.

```hcl
path "transit/encrypt/phase1-identifiers-encryption" {
  capabilities = ["update"]
}

path "transit/decrypt/phase1-identifiers-encryption" {
  capabilities = ["update"]
}

path "transit/hmac/phase1-identifiers-hmac/sha2-256" {
  capabilities = ["update"]
}
```

Write the policy and issue a short-lived, renewable service token using the organization's normal identity/authentication method:

```powershell
bao policy write phase1-identifier-runtime .\phase1-identifier-runtime.hcl
bao token create -policy=phase1-identifier-runtime -period=24h
```

Supply the resulting token through the deployment secret manager. Do not put it in source control, `.env.example`, logs, or build artifacts. Configure the API with:

| Variable | Value |
| --- | --- |
| `OPENBAO_ADDR` | HTTPS address of the approved OpenBao cluster, with no embedded credentials or query string |
| `OPENBAO_TOKEN` | Runtime service token covered by the restricted policy |
| `OPENBAO_TRANSIT_ENCRYPTION_KEY` | `phase1-identifiers-encryption` |
| `OPENBAO_TRANSIT_HMAC_KEY` | `phase1-identifiers-hmac` |
| `OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION` | Active HMAC key version, initially `1` |
| `OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS` | Active and still-supported prior versions, initially `1` |

The encryption key and HMAC key must remain separate. The application records the Transit encryption version with ciphertext and the HMAC version with each blind index. It never receives the underlying key material.

## HMAC key rotation

1. An OpenBao operator rotates the HMAC Transit key:

   ```powershell
   bao write -f transit/keys/phase1-identifiers-hmac/rotate
   bao read transit/keys/phase1-identifiers-hmac
   ```

2. Deploy the new `latest_version` as `OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION` and configure both it and the previous version in `OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS` (for example, active `2`, supported `1,2`). New writes use the active version; duplicate review computes candidates for every supported version.

3. Run the controlled tenant-scoped re-index using the restricted application database role. The command uses batches of at most 500 rows and checks that no row remains for the retiring version:

   ```powershell
   $env:DATABASE_URL = '<restricted app-role database URL>'
   npm run db:reindex:identifiers -- <tenant-uuid> openbao-hmac-v1 100
   ```

   Repeat for each tenant. Missing or unknown key versions fail closed; do not remove a version from runtime configuration while any tenant still has rows using it.

4. After every tenant has passed the completeness check, deploy the active version alone in `OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS`. Only then may an operator raise the HMAC key's minimum permitted version according to the OpenBao change procedure.

Rotation of the encryption key is separate. Transit ciphertext carries its encryption version, so OpenBao can decrypt older ciphertext with retained key versions while new writes use the current version. Do not disable or delete an encryption key version while any stored value still depends on it.

## Local acceptance tests

`npm run test:bdd:wp3.2` starts a temporary loopback-only OpenBao dev server, provisions disposable Transit keys, runs BDD-PRV-003 and BDD-PRV-004 through the API and restricted PostgreSQL role, and stops the server when the run ends. The dev server is in-memory test infrastructure; it is not durable key custody and must not be used for real data.

The Transit API's key-version behavior, ciphertext envelope, and HMAC operations are documented in the [OpenBao Transit guide](https://openbao.org/docs/secrets/transit/) and [Transit API reference](https://openbao.org/docs/next/api/secret/transit/).


## Rotation completion evidence

The bounded `db:reindex:identifiers` command authenticates with the restricted `symphony_app` role and refuses superuser or `BYPASSRLS` connections. On completion, it verifies no row remains under the retiring blind-index key version and inserts an append-only `identifier_index_rotation_audit` record. The JSON output includes the audit record ID (`auditId`), tenant UUID, key versions, row count and batch count; it contains no identifier values. The app role can insert a tenant-bound record but cannot select, update or delete the audit table.

The audit retains its immutable tenant UUID and key-version/count facts after tenant purge; migration 0039 sets the separate tenant foreign key to NULL when the tenant is deleted. Privileged audit review is performed through a separately controlled database role, with tenant context set when required by RLS.
