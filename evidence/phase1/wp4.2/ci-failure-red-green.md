# WP4.2 CI regression fix evidence

**Candidate:** `41f69be1367958beebe8b275dea36f1591e4f81e`

## Red phase

The supplied CI output showed two failures after WP4.2 migrations:

- `migration-runner.integration.test.ts` could not find an authenticated opaque session (`forcedChangeRequired` was undefined). Migration 0046 had enabled forced RLS on `auth_sessions`, while the migration-owned token lookup ran without a tenant context.
- `tenant-rls-app-role.integration.test.ts` expected exactly 104 policies but saw 203. The count included WP4.2's additional `wp4_2_*` purger policies alongside the WP1.5 manifest policies.

The first green attempt exposed two further gaps: the outbox test also assumed only WP1.5 policies, and the session integration fixture used the migration-owner pool to update expiry timestamps without tenant context, so forced RLS correctly rejected the fixture update. The failure then moved from missing lookup data to the unexpired-session assertion.

## Green phase

- Added forward-only migration `0047_auth_session_lookup_rls.sql`. It permits the migration-owned opaque-token function to SELECT under forced RLS. The SELECT exception is separate from INSERT, UPDATE and DELETE restrictive policies, which continue to require the tenant context.
- Updated WP1.5 policy checks to compare the exact named manifest policies and separately constrain additional tenant-table policy names to `wp4_2_*`. The outbox test now verifies the two purger policies have the purger role and the intended SELECT/DELETE commands.
- Updated the session integration fixture to make expiry mutations through the app-role pool in a transaction-local tenant context.
- The candidate-bound disposable PostgreSQL 18 verifier applied 48 migrations and passed all migration tests (19/19), WP1.5 tenant RLS tests (5/5), and WP4.2 purge scenarios (6/6). The temporary cluster was removed; zero destructive statements ran outside it.

Full outputs: `migration-suite.log`, `tenant-rls-integration.log`, and `acceptance.log`.
