# REM-WP3.1 execution record — 2026-11-23

**Disposition:** `BLOCKED — TESTED / NOT ACCEPTED`

**Candidate context:** HEAD `d9794cb6302a48857799c8e6ee312bfea0b9e285`, branch `codex/prototype14-remediation-resync`. The worktree was dirty at start and remains dirty; this record is not exact-candidate acceptance evidence.

## Run control

- Node 26.7.0; npm 12.2.0; workspace dependencies resolve from the checked-in package manifests/lockfile.
- `npm run verify:toolchain`: passed (Node 26.7.0, npm 12.2.0, PostgreSQL 18.0 package build).
- `npm run typecheck:v4`: passed on the recorded working state.
- `npm run verify:arch`: passed (190 modules, 435 dependencies).
- `npm run verify:trace`: passed (205 scenarios discovered; 32 hard non-@wip scenarios have step definitions).
- REM-WP0.7 and REM-WP0.9 evidence is recorded as passed at `f1fa5f9413747c0ac3cbd73413179101d33f653e`, an ancestor of this HEAD. Their scope is contracts/mapping, not product-path privacy behavior.

## Existing audience boundary found during audit

| Audience | Current helper behavior | Audit note |
| --- | --- | --- |
| Union/TA/PFI/fund manager/external verifier | Returns an empty member projection. | Safe at this helper boundary, but there is no production caller or aggregate-route proof. |
| Cooperative officer | Returns own record; for other records masks strings matching NRC/email patterns. | Validate exact allowed fields and any nested projection only after locating an approved caller/schema. |
| Internal verifier | Same other-member masking path as officers. | Preserve the accepted owner map's exact semantics; no broader data exposure inferred. |
| Public inspection | Emits only the four declared statutory fields. | Legal meaning remains contract/source controlled. |
| Platform admin/enroller | Returns the full member record. | Explicitly allowlisted internal roles only. |
| Unknown runtime role | Was previously allowed to fall through to full record; now returns `{}`. | Red/green regression test added. |

The existing helper has no non-test call sites in `apps/api/src`; therefore this table describes helper behavior, not an approved API response contract.

## Red/green tests

Tests were added before the related production changes.

Commands:

- Red role test: `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts -t unknownRuntimeRole`
- Red string scrub test: `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts -t 'every NRC occurrence'`
- Red record scrub test: `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts -t 'every NRC occurrence without'`
- Green focused suite: `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts`

1. `unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord`: red. The serializer returned the full object, including `NAME_CANARY_UNKNOWN_1`, `TSUNKNOWN1/01/1`, the email canary and person ID. After an explicit runtime role allowlist and defensive deny fallback, the complete focused file passed.
2. `removes every NRC occurrence from one log string`: after correcting the fixture to two NRC-shaped numeric values, red. One NRC remained because the replacement was non-global. The same behavior was demonstrated in the record scrubber test: first value replaced, second value remained.
3. After using global replacements in both scrubbers, `npm run test:api --workspace @symphony/api -- src/__tests__/masking-serialiser.test.ts` passed: 9 tests.

The red-run assertions and results above are transcribed from the command output retained in this execution session; the original red stdout was not separately saved before implementation. The green results are summarized here. This record does not claim the missing raw log artifact was captured.

## Package checks

- `npm run typecheck --workspace @symphony/api`: passed.
- Full API package suite, run with `.env.local` and `.env` explicitly loaded: failed. 34 tests passed, 2 skipped; the WP5.3 PostgreSQL integration suite failed during migration `0013_tenant_rls_app_role.sql` because the configured migration role was denied `SET ROLE symphony_outbox_writer`.
- The mapped BDD tag selection for BDD-PRV-006 and BDD-PRV-009 ran 5 scenarios / 26 steps and passed, but this is **not acceptance**. BDD-PRV-006's current testkit step fabricates event objects and log lines in memory. The BDD work-package map requires the real event/log serialization path with NRC-shaped canaries.

BDD command: `node --env-file-if-exists=.env.local --env-file-if-exists=.env --import=tsx node_modules/@cucumber/cucumber/bin/cucumber.js --config cucumber.cjs --profile default --tags "(@BDD-PRV-006 or @BDD-PRV-009) and not @wip"`.

## Acceptance blocker

No production member-add/edit/verify command or caller of `maskMemberRecord`, `scrubNrcFromRecord`, or `scrubNrcFromString` was found in the API product source. The only `domain_events` producer in the command composition is the capacity-delegation path; the frozen BDD-PRV-006 step invents member events inside testkit. The existing `/commands` route has no member lifecycle commands. Do not invent a new member API or claim the in-memory BDD as product acceptance. Resolve the product-path/BDD-owner-map scope decision before further WP3.1 implementation.

BDD-PRV-009's step directly constructs the domain `DataModeGuard`; its five BDD examples passed, but no API member-add route currently connects that guard to a member persistence path. Confirm whether the accepted owner-map requirement intends domain validation alone or requires an API command boundary before claiming WP3.1 acceptance.

**Current safe code changes:** runtime roles outside the explicit allowlist now return an empty projection; both NRC scrubbers replace every NRC-shaped occurrence. These focused behaviors are tested, but they do not close REM-WP3.1.
