# REM-WP2.3 Capacity and delegation commands

**Status (2026-11-22): REOPENED by approved D-23 addendum; implementation and gate evidence pending.** D-19 and the amended WP2.1 matrix implement the four capacity/TA actions described below. Owner approval now adds a separate cooperative-scoped `reconciliation.inbox.takeover` grant/revoke capability, implemented as `SetReconciliationTakeover`. This reopens WP2.1 policy, WP2.2 trusted resolution, WP2.3 command persistence, WP2.4 race proof, WP2.6 lock coverage, and WP1.7 access acceptance. The new command uses the existing trusted source-backed acting Chair/Vice resolution and the canonical D-16 lock service. Migration `0035_reconciliation_takeover_assignments.sql` creates the assignment and append-only access-audit tables. The previous WP2.3 exact-candidate PASS is historical evidence for the prior contract and does not verify D-23.

The six mapped WP1.6 scenarios execute through the real Fastify/PostgreSQL composition: BDD-AUD-002, 003, 005, 008, 009, and 014. The original implementation candidate `c2764c6a2f7bc684f49cc8ea877f14ccc9a341f4` and the status-reconciliation candidate `86feb09f334f8c6374ea364850631b8eccbafc5a` both passed all eight expanded scenarios and 69 steps. Exact-candidate WP2.3 closure and the WP1.6 predecessor dependency verifiers pass for the status-reconciliation candidate. The implementation candidate is distinct from the evidence commits that retain and verify its closure record.
**Entry:** REM-WP2.2 and REM-WP2.6 must have candidate-bound passing evidence.
**Authority:** REM-WP2.1 policy matrix v2, D-19 (which amends the relevant D-17 cohort-target and generic acting-officer grant language), `docs/phase1/API_CONTRACT.md`, `docs/phase1/COMMAND_TRANSACTION_CONTRACT.md`, and the D-16 serialization specification.

## Bounded scope

The D-19 baseline implements four Phase 1 policy action families. D-23 adds two action IDs and a dedicated registered command discriminator `SetReconciliationTakeover` with strict `grant`/`revoke` operation. The extension is limited to a single cooperative, one current member grantee, and a substantive or source-backed acting Chairperson/Vice-chairperson grantor.

- capacity grant;
- capacity revoke;
- TA-scope delegation grant;
- TA-scope delegation revoke.

Those policy action IDs do not by themselves determine HTTP registration. D-19 resolves the product semantics; this contract defines the registered command mapping. Do not infer command registrations from legacy service names.

Use persisted actor, tenant, organization, appointment/capacity/delegation and direct cooperative-scope facts. Persist command receipts, source mutation, immutable domain event, outbox and D-16 scope-version changes atomically through the accepted REM-WP1 transaction path and REM-WP2.6 lock service. The trusted workspace projection reads the source records; WP2.3 does not invent a second authority projection. Revocation must not modify historical findings or create a Phase 2 finding workflow.

First-class cohort creation, membership transitions, closure and historical treatment remain future work. A TA command targets one existing cooperative and does not create a cohort or imply group membership.

## Contract artifact

`capacity-delegation-command-contract.json` records the resolved command discriminators, schema version, strict request/result schemas, aggregate UUID target, actor/session/tenant provenance, allowed actor classes, direct cooperative target, effective interval and boundary semantics, duplicate/replay/revoke outcomes, event and authority read-model mapping, audit behavior, receipt semantics, affected D-16 scopes, and requirement/source trace.

Generic capacity commands accept `internal_verifier`, `field_agent` and `delegate`; `delegate` requires a documentary `sourceRef`. Generic commands reject `acting_officer`. D-20's assisted exception requires an authenticated `platform_enroller`, exact open session, persisted presence/NRC-sighting/consent-to-act attestations, and command-recorded representative approval. TA scope targets one existing cooperative and records union, delegatee, manager, agreement reference and half-open effective interval. `agreementRef` is preserved as documentary provenance only; no legal-validity check is claimed. Semantic repeats return a receipt without source/event/outbox/version writes; grant after expiry/revocation creates a new row; conflicts are terminal and non-mutating. Exact command payload/result schemas and event mapping are in `capacity-delegation-command-contract.json`.

`POST /commands` composes the three registered WP2.3 command discriminators through persisted-session authentication and the restricted PostgreSQL transaction path. Candidate `86feb09f334f8c6374ea364850631b8eccbafc5a` is gate-verified; its retained verifier outputs are listed in `task-evidence.json`. The next mapped work is REM-WP2.4's serial-order and immutable-history proof, followed by REM-WP2.5's full Phase 1 BDD scope closure.

`GET /reconciliation/:reconciliationId` now has a tenant-scoped authenticated access path. It checks current original-actor authority or the current membership plus persisted takeover assignment, applies protected D-16 scope locks, checks expiry/tombstoning, and writes an append-only access audit row before returning the decrypted payload. This code is not yet candidate-verified. The D-23 extension invalidates the previous WP2.3, WP2.4 and WP2.6 evidence for the expanded authority mutation inventory; new PostgreSQL checks and both serial orders are required before closing those records.
