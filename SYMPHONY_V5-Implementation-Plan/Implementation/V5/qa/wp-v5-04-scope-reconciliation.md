# WP-V5-04 scope reconciliation and scenario contracts

**Status:** PREPARATION / NOT READY FOR EXPECTED-RED. No product behavior or acceptance result is claimed by this record.

## Ownership and registration

The inventory already registers ten WP-V5-04 primary scenarios: AT-016, AT-017, AT-018, AT-020, AT-024, AT-036, AT-037, AT-038, AT-039 and AT-040. Their feature contracts are in `features/e01_acceptance.feature`; all remain `NOT_IMPLEMENTED`. AT-017 now has test-only Cucumber bindings that reach the authenticated API and isolated PostgreSQL setup, so it is `EXECUTABLE` for the expected-red gate only. The other nine remain `NOT_EXECUTABLE` until their scenario-specific bindings are added. Registration and step dry-run are not execution evidence.

AT-014 and AT-015 remain owned by WP-V5-01/B03, AT-064 by WP-V5-07/X01, and AT-082 by WP-V5-08/R01. They are supporting dependencies only; they do not count toward WP-V5-04's ten primary scenarios.

## Scenario behavior and test boundaries

| Scenario | Required behavior and positive assertion | Negative/security/history assertion | Boundary |
|---|---|---|---|
| AT-016 | Mandated, independent external verifier records a result against an exact evidence version with authority, method, criteria, time and limitations. | Provider lacking authority or independence cannot produce `independently_verified`; no self-verification. | Verification API, authority service and PostgreSQL. |
| AT-017 | Acquisition and derivation retain tenant-scoped identity and exact source version, processing activity, responsible actor, tool/version, timestamp and output; read-back reconstructs lineage. | Missing required provenance is rejected; cross-tenant source references fail. This is the representative expected-red candidate. | Authenticated API and PostgreSQL. |
| AT-018 | Correction creates a linked immutable version; dispute/challenge is a separate record; old findings remain bound to the reviewed version. | Prior versions/findings are not rewritten; correction does not resolve or erase a dispute. | Evidence API and PostgreSQL. |
| AT-020 | Authorised export includes selected records/versions, provenance, integrity digests, scope, recipient and generation metadata; counts and digests recompute. | Unauthorised scope/recipient is denied; package excludes unselected evidence. | Export API, package bytes and independent digest/count verification. |
| AT-024 | In-scope, current verifier mandate succeeds for the assigned claim/project/time scope. | Wrong claim/project, expired mandate or out-of-period attempt is denied and audited. | Verification API, authority records and PostgreSQL. |
| AT-036 | Multi-source derived evidence identifies every exact source version, actor, activity, tool/version and timestamp. | Incomplete lineage cannot be accepted where required; cross-tenant links fail. | Provenance API and PostgreSQL. |
| AT-037 | Altered stored bytes fail integrity verification and create a failed check record; prior custody history remains readable. | Restricted ordinary application role cannot update/delete custody events; digest is described as byte integrity, not factual truth or tamper-proofness. | Object-store test adapter, API and PostgreSQL restricted role. |
| AT-038 | Authorised signer attests to an exact evidence version and retains the authority proof. | Missing identity/capacity/authority is denied; a statement cannot float across versions. | Attestation API, authority policy and PostgreSQL. |
| AT-039 | Synthetic configured retention decision produces audited disposition when authorised; active hold retains the evidence. | Active hold blocks disposal; unauthorised disposition is denied; no retention period or legal rule is invented by the test. | Retention evaluator, disposition API and PostgreSQL. |
| AT-040 | Portable package includes selected versions, provenance, custody, integrity metadata, scope and limitations and verifies outside the source application. | Independent verifier detects changed/missing bytes, records or lineage; recipient scope is enforced. | Export package plus independent verifier process. |

Fixture policy: generated synthetic tenant, actors, evidence bytes, authority mandates, dates, claims and projects only. Retention and legal-hold tests supply explicit fixture policy inputs; they do not encode an assumed legal retention duration. Every API denial assertion checks zero partial writes and an attributable audit result where the contract requires one.

For AT-017's executable oracle, the proposed API shape is `POST /evidence/{evidenceId}/derivations` with exact source/output version IDs, processing activity, responsible actor, tool/version and timestamp, followed by `GET /evidence/{evidenceId}/provenance` returning a reconstructable derivation record. These concrete route/response mechanics make the PRS/SDD semantic contract testable; they are not a legal, retention or external policy decision. The test asserts the semantic values and exact version links, rather than accepting only an HTTP success status.

## Current blockers and ordered resolution

1. **Manifest absent:** resolved for preparation by `tools/ci/gate-manifests/v5-wp-04.json`, whose status remains `NOT_READY`; it declares scope and intended gate contracts without claiming red evidence.
2. **Card/inventory mismatch:** the card currently lists fourteen IDs without distinguishing ownership. Update its acceptance section to the ten primary scenarios plus four supporting scenarios above, then validate exact reconciliation.
3. **Non-executable scenarios:** AT-017 is executable for the test-only expected-red boundary; nine scenarios remain unbound. Add WP-V5-04 scenario-specific Cucumber bindings and fixtures at the boundaries in this table. Full WP acceptance requires all ten executable and passing.
4. **Expected-red not proven:** execute AT-017 against the unchanged product implementation only after its real API/PostgreSQL test path is ready. Preserve the targeted behavior assertion failure, not setup/infrastructure failure, and retain/retrieve/hash-verify evidence in SeaweedFS.
5. **Hosted gate not passed:** the required hosted `V5-WP-START` check must pass before production behavior changes. Local preparation cannot be represented as hosted gate evidence.

The WP-V5-00 and WP-V5-01 predecessor exits are accepted per the serial sequence. Draft specification and outstanding specialist approvals remain tracked under their canonical decision IDs. The owner implementation authorization permits only its stated development scope; it does not approve the underlying policy/legal/security/privacy decisions or enable live use. Tests and fixtures remain synthetic/configurable where those decisions are pending.

## Gate and acceptance accounting

The manifest selects exactly the ten inventory-owned scenarios. Expected-red selects only AT-017. This is a test-first gate selection, not a reduction of eventual acceptance scope. The four supporting scenarios remain separately owned and are not included in the expected scenario count. No scenario is counted passed, skipped, or accepted by this preparation record.
