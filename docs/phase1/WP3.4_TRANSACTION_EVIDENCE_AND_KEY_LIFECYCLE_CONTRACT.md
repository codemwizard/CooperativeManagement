# WP3.4 Cooperative transaction evidence and key lifecycle contract

Status: approved product direction; implementation in progress

## Product decisions

- For cooperative member and operational data, the cooperative is the controller and Symphony is its processor. Symphony is a controller only for separately recorded Symphony purposes.
- The cooperative or regulated institution remains the authoritative source of record. Symphony stores a tenant-scoped evidentiary copy with provenance and integrity data.
- The bounded product fact is `CooperativeTransactionEvidence`; this is not a general contribution-management subsystem or accounting ledger.
- Identity data and the relationship that can reconnect a person to evidence are separate from the retained transaction facts and have independent retention and key lifecycles.
- Each evidence retention unit has its own retention decision, controller-approved basis, trigger/expiry and legal-hold state. No universal statutory period is inferred by Symphony.
- A retention operation is allowed only after the record is explicitly marked eligible by the controller-approved schedule and no hold applies. Consent withdrawal alone does not make transaction evidence eligible.
- WP3.4 test/dev key lifecycle uses one OpenBao Transit key per independently deletable retention unit. Key names are derived from a one-way digest of opaque internal references; raw identifiers and key material are never logged or persisted in application tables.
- The application database is not the authority for key destruction. A restored database snapshot must consult the still-current key service before serving encrypted fields. This proves database-backup recovery behavior in the local test environment; it does not certify recovery of OpenBao's own storage backups or production operations.

## Minimum persisted evidence shape

The implementation may use one table or a small set of tables, but must preserve these semantics:

- tenant and cooperative ownership;
- opaque evidence ID and random pseudonymous subject reference;
- transaction type, time, amount/currency where present, source reference/version and integrity hash;
- separately encrypted person-link or other direct identity payload with an independently destroyable key reference;
- controller-approved retention basis/class, trigger, expiry, legal hold, and disposition state;
- append-only lifecycle audit metadata containing actor/source, outcome and time, never plaintext, ciphertext or key material.

Only the minimum fields needed by PRV-007 are required in this remediation. Any broader statutory record-class matrix must be separately approved for each controller before production retention schedules are activated.

## Authorized path and acceptance

- Writes and reads are tenant scoped and use the authenticated cooperative context; tests must exercise the restricted application role and RLS, not only an owner connection.
- PRV-007 must persist the evidence and encrypted identity link, perform an eligible retention operation, and read the evidence after a new database connection/process instance.
- Acceptance proves decrypt before destruction, durable refusal after destruction, evidence facts remain, another tenant/retention unit remains usable, holds prevent destruction, failed destruction does not record success, and database restore cannot restore decryption while the key service retains the destruction state.
- The local OpenBao/Test profile is test/dev evidence only. No production key custody, statutory classification, or OpenBao-backup recovery claim is made by WP3.4.

