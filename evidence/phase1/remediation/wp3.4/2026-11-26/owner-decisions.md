# WP3.4 owner decisions — 2026-11-26

The owner-provided product direction resolves the prior product-model blocker. Recorded implementation decisions:

1. Cooperative is the controller for cooperative/member processing; Symphony is processor for those purposes and a separate controller for its own independently specified purposes.
2. The cooperative or regulated institution is the authoritative financial source of record. Symphony stores a verifiable evidentiary copy, not a replacement ledger.
3. Implement bounded `CooperativeTransactionEvidence`, not a generic contribution-management subsystem.
4. Separate identity/link records from transaction facts and govern each by independent record-level retention and encryption lifecycles.
5. Controller-approved record classification determines retention. No universal ten-year or post-cessation default is added.
6. Implement a tenant-authorized persistence path and a per-retention-unit key destruction boundary. Test database restore against the key service's surviving destruction state; explicitly exclude production and key-service-backup certification.

Engineering choice for WP3.4: use the existing OpenBao Transit service as the test/dev external key authority, with separately named per-retention-unit keys, and a tenant-scoped PostgreSQL evidence repository. The existing shared-key identifier adapter is not reused for destruction. These are implementation choices within the approved boundary, not requests for additional owner decisions.

The source decision text is user-provided and is not a legal opinion or production compliance approval. Production use still requires controller-specific legal classification, retention schedule approval, and operational recovery design for the key service.

