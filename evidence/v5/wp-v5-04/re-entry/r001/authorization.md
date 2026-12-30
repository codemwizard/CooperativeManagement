# WP-V5-04 Controlled Re-Entry R001 Authorization

**Status:** Owner-authorized controlled re-entry; test-only gate preparation in progress.
**Work package:** WP-V5-04 — Evidence and assurance.
**Cycle:** R001.
**Owner authorization:** `docs/agent-bootstrap/v5-reconciliation/OWNER-DISPOSITION-REQUEST.md`, recorded 2026-12-29.
**Active baseline:** `main` commit `1b26df4bea0b4aa7a6b40faa28bee95412054371`, tree `8a59df7d531ffd1c6d942abb928cc8931bc8be19`.
**Working branch:** `feature/phase2/wp-v5-04-r001-remediation` in `artifacts/wp-v5-04-r001-remediation/`.

## Preserved prior exit

The prior development exit remains `ACCEPTED_WITH_APPROVED_EXCEPTIONS` for candidate `41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae`, tree `3a17082d1fa745f13a96a215bdd68cd3c2431a28`, with hosted run `51294068653`. AT-016 remains unpassed and assigned to WP-V5-07 under CF-EG-09; the prior exception is not included in R001's scenario scope and is not changed here. The prior manifest, review, exit decision, expected-red objects, and closeout evidence are preserved unchanged.

## Authorized R001 scope

The owner authorized WP-V5-04 re-entry for AT-086 and AT-087, with task-by-task treatment of CF-EG-01 through CF-EG-06. R001 will implement a synthetic-data, real API/PostgreSQL/object-store path suitable for MVP/UAT verification. It will not claim professional accreditation, legal sufficiency, factual truth, external-provider operation, or production readiness.

AT-086 covers safe evidence acquisition and offline/resumable synchronization: tenant-bound session, idempotent retry, chunk integrity, quarantine of incomplete or rejected content, complete-object server digest verification, immutable version creation, append-only acquisition/custody events, and exact claim/version linkage.

AT-087 covers exact tenant/evidence-item/version/action/purpose authority with validity and revocation checks, denied-operation audit evidence, and explicit distinction among observation, assisted capture, attestation, internal verification, and independent verification. Existing grant/mandate foundations remain authoritative; no parallel authorization system is authorized.

## Re-entry sequence and gates

R001 follows `WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md`: candidate-bound scope; executable Cucumber tests; test-only expected-red and verified artifacts; re-entry start-gate pass; implementation; full cycle and WP regression; clean candidate freeze; independent review of that exact candidate; then owner exit decision. No product behavior changes before the test-only expected-red evidence is accepted and `verify:v5:reentry-start` passes.

The CF-EG-01–06 development dispositions and interim limits are recorded in `scope-reconciliation.json`. Architecture/QA contract review must be attributed in the cycle evidence before the R001 exit; unresolved professional or policy decisions remain explicit and block only the relevant live activation path.
