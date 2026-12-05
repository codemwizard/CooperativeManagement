BEGIN;

-- WP4.2 forces RLS on auth_sessions. The existing opaque-token lookup is a
-- tightly scoped SECURITY DEFINER function owned by symphony_migrator, so give
-- that function SELECT-only access without weakening tenant checks for writes.
DROP POLICY auth_sessions_tenant_scope ON symphony.auth_sessions;

CREATE POLICY auth_sessions_migrator_token_lookup ON symphony.auth_sessions
  FOR SELECT TO symphony_migrator
  USING (true);

CREATE POLICY auth_sessions_tenant_select_scope ON symphony.auth_sessions
  AS RESTRICTIVE FOR SELECT TO PUBLIC
  USING (
    user_id IS NULL
    OR tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
    OR current_user = 'symphony_migrator'
  );

CREATE POLICY auth_sessions_tenant_insert_scope ON symphony.auth_sessions
  AS RESTRICTIVE FOR INSERT TO PUBLIC
  WITH CHECK (
    user_id IS NULL
    OR tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );

CREATE POLICY auth_sessions_tenant_update_scope ON symphony.auth_sessions
  AS RESTRICTIVE FOR UPDATE TO PUBLIC
  USING (
    user_id IS NULL
    OR tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
  )
  WITH CHECK (
    user_id IS NULL
    OR tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );

CREATE POLICY auth_sessions_tenant_delete_scope ON symphony.auth_sessions
  AS RESTRICTIVE FOR DELETE TO PUBLIC
  USING (
    user_id IS NULL
    OR tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );

COMMENT ON POLICY auth_sessions_tenant_select_scope ON symphony.auth_sessions IS
  'The migration-owned opaque-token lookup may select by token hash; app reads remain tenant-scoped and all mutations retain the tenant predicate.';
COMMENT ON POLICY auth_sessions_migrator_token_lookup ON symphony.auth_sessions IS
  'Permissive SELECT policy for the restricted migration-owned opaque-token lookup function; no session mutations are permitted by this policy.';

COMMIT;
