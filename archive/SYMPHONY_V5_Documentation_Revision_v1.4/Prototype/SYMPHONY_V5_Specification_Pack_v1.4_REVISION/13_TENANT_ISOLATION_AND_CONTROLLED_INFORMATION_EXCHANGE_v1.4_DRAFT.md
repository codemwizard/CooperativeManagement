# Tenant Isolation and Controlled Information Exchange Specification — v1.4 DRAFT
**Authority:** subordinate to SDD; isolation is invariant.
## Tenant model
Independent legal entity per tenant. Cooperative-enrolled members are within cooperative tenant. Independently established enterprises are distinct tenants. Tenant-owned records have tenant-local references and ownership.
## Prohibited
Cross-tenant foreign keys/references, ambient cross-tenant reads, shared mutable records, implicit projections, uncontrolled contamination, authorization based only on relationship labels.
## Exchange pattern
Purpose-limited disclosure of a portable, independently controlled artifact (or verifiable export), authorized by origin tenant and relevant data subject/legal authority; record package, recipient tenant, purpose, fields, consent/authority basis, issue time, expiry/revocation policy, provenance, integrity and access audit. Import is recipient-owned copy with source provenance, not foreign record reference; updates do not silently propagate.
## Affiliate Cooperative
Reassess project observation grants/projections. Do not carry forward unless demonstrated compliant with invariant. Non-compliant workflows remain unsupported/open.
## Acceptance
Automated tenant isolation tests cover API, queries, background jobs, exports, caches, events and references; cross-tenant attempts deny; exchange creates recipient-local artifact and auditable lineage. Data-sharing legal basis and policy remain open.