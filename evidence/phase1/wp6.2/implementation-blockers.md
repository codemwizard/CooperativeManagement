# REM-WP6.2 implementation and acceptance status

**Status:** Implementation and focused acceptance pass on exact clean candidate `cbb26f29c7ae525b136f29b119c518ffc44f1c51`; exact-candidate verification is recorded in `task-evidence.json` and `closure-verification.log`.

## Candidate-bound refresh

The earlier closure attempt used candidate `0ad3cac33c030bb180c8ca1848bc8ab13140517d`. The verifier rejected `.github/workflows/ci.yml` because that workflow change was committed after the recorded candidate, while the verifier permits only evidence/status documentation after a candidate. The rejection was a valid stale-candidate boundary check. Candidate `cbb26f29c7ae525b136f29b119c518ffc44f1c51` includes the workflow history and the restricted migration-role fix; the fresh exact-candidate rerun passes without broadening the verifier's allowed post-candidate paths.

## Implemented scope

- `GET /demo/status` and `POST /demo/reset` use the persisted authenticated session. Actor and tenant values come only from server configuration and session identity; request bodies cannot choose a target.
- Target proof reads the database name and exact database comment, checks the `symphony_app` role has no superuser/RLS-bypass/purger membership, and requires the fixed control fixture row under tenant RLS.
- Reset updates only the documented `demo_control_state` row. It does not call the WP4 purge or seed command and does not mutate business tables. A structured log event is emitted only after commit and carries no actor or tenant identifiers.
- The Vite UI requires the demo profile tuple and the explicit build flag. The panel is mounted only after `/demo/status` authorizes the current session. The production bundle is verified with the raw flag enabled under a production profile and contains none of the panel or reset endpoint fingerprints.
- The documented fixture reset baseline is in `docs/phase1/DEMO_AUTHORIZATION_CONTRACT.md`.

## Closed acceptance

- Focused API policy and route tests, plus real PostgreSQL tests on an isolated generated `_demo` database, pass. A persisted session resets the configured row; the outside-tenant row remains unchanged; wrong actor and wrong marker requests are denied without row changes.
- Workspace/client tests pass for server-gated control visibility, explicit confirmation, success, cancellation, and denial messaging.
- BDD-UXW-010 and BDD-UXW-011 pass in the served Playwright/Cucumber browser against the authenticated API and isolated PostgreSQL database.
- The production bundle scan, API/workspace typechecks, feature sync, traceability, and architecture checks pass.
- Disposable migrations run as `symphony_migrator` with `NOSUPERUSER` and `NOBYPASSRLS`; the postgres test-admin is limited to disposable database and synthetic fixture setup/cleanup. Temporary migration credentials and the outbox-writer role grant are restored after the run.

## Runtime configuration remains fail-closed

Neither `.env` nor `.env.local` has demo actor, tenant, or marker values. This is intentional: production/demo deployments remain unable to authorize the reset until an operator configures `DEMO_ACTOR_ID`, `DEMO_TENANT_ID`, `DEMO_TARGET_MARKER`, and `SYNTHETIC_ONLY=true` for a marked `_demo` target. The acceptance runner generates ephemeral synthetic IDs and drops its database after the browser suite.
