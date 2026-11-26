# Residency and key provider startup policy

The API validates deployment policy before creating a PostgreSQL pool, registering mutating routes, or binding its listener.

Real-data staging and production require:

- `DATA_RESIDENCY_REGION`: the selected region identifier.
- `APPROVED_RESIDENCY_REGIONS`: the comma-separated, versioned allowlist supplied by trusted deployment configuration.
- `RESIDENCY_POLICY_VERSION`: the non-secret identifier for that approved policy.
- `IDENTIFIER_KEY_PROVIDER_CLASS`: `approved-managed` for staging or `approved-production` for production.
- An OpenBao endpoint using HTTPS, with no embedded credentials, query, or fragment; loopback and localhost endpoints are rejected. The Transit token and distinct encryption/HMAC key configuration must also be present.

Test and demo profiles cannot select either approved real-data provider class. A database-backed test profile must use a loopback PostgreSQL URL naming a database ending in `_test`, set `SYNTHETIC_ONLY=true`, and identify its provider as `test-development`; the demo profile requires a database ending in `_demo`, `SYNTHETIC_ONLY=true`, and provider class `development`. When these declarations conflict with the selected runtime profile, startup fails before a listener or database pool is created.

The region list and provider class are deployment inputs. They are not hardcoded in product code and must be controlled by the deployment authority. A value in this configuration is an operational assertion, not independent proof of a cloud provider's physical location, legal approval, backup placement, or production key custody. Those remain deployment and independent-review evidence. Missing or malformed residency policy fails closed; the application does not substitute a guessed region.

Startup refusals use stable codes: `RESIDENCY_POLICY_NOT_CONFIGURED`, `RESIDENCY_REGION_REQUIRED`, `RESIDENCY_REGION_NOT_APPROVED`, `KEY_PROVIDER_NOT_APPROVED`, `KEY_PROVIDER_PROFILE_MISMATCH`, `KEY_PROVIDER_CLASS_REQUIRED`, and `DATABASE_PROFILE_MISMATCH`. Refusal messages contain no credential, token, key name, or connection string.
