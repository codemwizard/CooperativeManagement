# Phase 1 privacy and legal-assumption contract

**Contract:** `phase1-privacy-control-v1`  
**Status:** Engineering approach and legal-review approval assumed granted at user direction, 2026-11-07; requirement-to-entity/transition/BDD trace and implementation evidence remain pending.
**Authority:** ADR-014/015/016; `03-specification-delta.md` §§8, 13; PRV-001–011; decision register O-4/O-5/O-6/O-10; Phase 1 REM-WP0.7 and REM-WP3.3.

Technical minimization, encryption, masking, no-PII events/logs, audience boundaries and residency refusal are mandatory engineering controls. Per the user's explicit instruction, owner signatures and legal validation for the approved Phase 1 baseline are assumed granted as of 2026-11-07. This assumption is not independent verification of a legal source or a claim that implementation is compliant. Preserve `needs_legal_validation` on any legal interpretation not individually identified and validated in the source pack; no untraced conclusion is added.

## REM-WP3.3 persistence scope map

| Candidate state/transition | Source and scenario | What acceptance proves | REM-WP0 disposition |
|---|---|---|---|
| Consent exists before PII entry; purpose is `cooperative_record_keeping` | PRV-001; BDD-PRV-001 | Reject add-member without consent, accept after consent | Minimum persisted fact: person, purpose, `lawful_basis=consent`, grant time, and the scenario's evidence reference. Reuse `consent_records`; do not add a generic purpose catalogue or consent portal. |
| Consent withdrawal is recorded and triggers retention evaluation | PRV-001/005; BDD-PRV-002 | Persist withdrawal time and make retention evaluation start from that time; stop consent-dependent identifier display unless another independently recorded purpose applies | Reuse `consent_records.withdrawn_at`; derive evaluation start from this timestamp. No scheduler, retention-duration field, or deletion job is authorized by this scenario. |
| Public inspection eligibility and fee policy | PRV-006; BDD-PRV-008 and BDD-PRV-018/019 | Read-only inspection and privacy-preserving audit; any fee value comes from reviewed policy | Keep policy configurable/`needs_legal_validation`; persist only version/reference if an accepted scenario requires it |
| Retention period, expiry and exceptions | PRV-005/008; BDD-PRV-007 | Personal fields become inaccessible while pseudonymous transaction facts remain; conflicts are surfaced | Two-year membership floor is cited in `03`; O-10 exceptions/legal advice open; no scheduler or broad legal rules engine |
| Legal source validation metadata | `03` §13 and decision register O-6; associated legal-catalogue scenarios | Source, version, status and reviewer are traceable; only source-backed validated entries may be treated as approved | Approval is assumed by owner instruction; source-level provenance and row-by-row trace still need evidence |
| Lawful-basis/consent purpose catalogue | O-4 and PRV-001/006 | Only the scenario's named purpose/data action is accepted | Purpose list requires owner/legal review; defer generic basis histories and consent portal |

The completed REM-WP0 requirement-to-field/command/audience/basis/retention/BDD trace is `evidence/phase1/privacy-field-requirement-map.json`. It explicitly distinguishes existing candidate schema from missing member-register/inspection entities and identifies exact scenario-listed candidate fields where no current entity exists. This is not approval to create every candidate entity: each persisted field and transition must remain tied to the specified acceptance behavior and BDD ID and be the minimum representation needed to prove it. Any unmapped item is deferred. The `03` source states membership data has a two-year floor and transaction facts may remain pseudonymized; these remain source-referenced contract assumptions. The owner/legal approval assumption does not supply missing source pages or substitute for row-by-row trace evidence.

### REM-WP3.3 minimum persistence decision (2026-11-23)

BDD-PRV-001 and BDD-PRV-002 are the only active consent-state scenarios in this bounded task scope. Their minimum durable state is already represented by `consent_records.person_id`, `purpose`, `lawful_basis`, `granted_at`, `evidence_ref`, and nullable `withdrawn_at`; the member's person record supplies tenant association. BDD-PRV-001 requires the product boundary to reject the member-data operation when no active consent exists for the named purpose. BDD-PRV-002 requires the withdrawal timestamp to survive a fresh connection and initiate evaluation at that timestamp; it does not require a background scheduler or invent a numeric retention duration. A consent withdrawal alone must not erase fields whose separate legal-obligation basis remains active. The existing in-memory `ConsentService` and synthetic Cucumber state do not prove those persistence/API behaviors, so REM-WP3.3 still needs an actual application persistence path and candidate-bound evidence. Do not add migration fields unless implementation inspection proves the existing columns cannot satisfy these exact behaviors.

## REM-WP3.2 identifier vault and blind-index threat model

**Status:** Bounded implementation policy for the mapped duplicate-review scenarios BDD-PRV-003/004; test/local key material only. This does not authorize production key custody or a legal identity decision.

### Normalization and indexed fields

- `nrc`: validate against the existing data-mode rules first. For the equality key only, remove ASCII space, tab, CR and LF around the whole value and uppercase ASCII `a-z`; preserve `/` separators and all other characters. Do not apply Unicode normalization, transliteration, punctuation stripping or digit rewriting. Reject control characters; preserve any other Unicode bytes exactly so an advisory real-mode format mismatch does not become a storage rejection. Encrypt the original accepted value (after outer ASCII whitespace trim) so presentation and review preserve what was entered.
- `community_attested`: trim ASCII space, tab, CR and LF at the ends and otherwise use the exact UTF-8 value; do not case-fold or normalize internal characters. It is an exact-token duplicate hint, not a globally unique identity. If no stable token is present, do not create an index.
- `passport` and `birth_cert`: no normalization/index profile is approved by the mapped Phase 1 scenarios. Keep encrypted storage possible under the schema, but do not issue blind-index queries for these types until a versioned field-specific profile is approved and tested.
- Index only the explicitly mapped `nrc` and present `community_attested` values. Never index names, addresses, contact details, occupation, free text, or every column by default.

### Scope, keys, rotation and match behavior

- Scope HMAC input to one tenant and one identifier type, using a versioned unambiguous encoding: `phase1-identifier-index-v1 || tenant_uuid_bytes || type_length || type_utf8 || normalized_value`. A lookup is always tenant-filtered and RLS-protected; cross-tenant matching is prohibited. Include no `person_id` so same-tenant duplicate candidates can be found.
- AES field-encryption key material and blind-index HMAC pepper are separate secrets with separate configuration names and access controls. Reject startup/test composition if they are equal or if a required version is unavailable. Never store either secret or normalized plaintext in the database, events, receipts, outbox, or logs.
- Store a blind-index key version with each index. Rotation is dual-read during a bounded re-index window: new writes use only the active version; duplicate review computes candidates under active and still-supported prior versions; a controlled tenant-scoped re-index decrypts and recomputes rows; old-version reads stop only after a completeness check proves zero rows remain. Missing key material fails closed; it must never be treated as “no duplicate.” Local/test provider rotation proves mechanics only and is not durable deletion or production custody.
- A match returns a minimal duplicate-review candidate to an authorized identity-review path. It is advisory; it does not merge people, select a legal identity, block unrelated actions, or disclose a matched identifier. No match is not proof of uniqueness across tenants or of identity validity. Review authorization and all subsequent writes remain independently checked.

### Threats and controls

Blind indexes reveal equality within the tenant/type/version scope and may permit guessing for low-entropy identifiers if the HMAC key is exposed. Reduce this risk with high-entropy separately held peppers, least-privilege access, tenant/RLS filtering, rate-limited review requests, minimal candidate responses and no raw values in diagnostics. Encryption uses randomized authenticated encryption; ciphertext is not deterministic. Tests must cover equality leakage scope, cross-tenant isolation, key separation, key-version overlap/re-index completion, unavailable versions, tampering, normalization boundaries, unauthorized lookups and review-only outcomes. These controls do not eliminate equality leakage or establish that an identifier is legally valid.

Deferred unless a mapped accepted requirement requires otherwise: generalized consent management, broad lawful-basis histories, consent portal, scheduled retention platform, legal rules engine, and unmapped retention transitions. The complete REM-WP3.3 row-by-row entity/field/command/transition/test map is not yet accepted; no REM-WP3.3 migration is authorized.
