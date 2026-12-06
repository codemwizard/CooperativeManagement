BEGIN;

-- WP4.2 introduced FORCE RLS for opaque sessions. The SECURITY DEFINER lookup
-- is owned by the migration role used to create it. Allow that trusted owner
-- through RLS while keeping application table reads tenant-scoped. This also
-- supports existing local databases whose migration owner is `symphony`.
DO $migration$
DECLARE function_owner name;
BEGIN
  SELECT r.rolname INTO function_owner
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_roles r ON r.oid = p.proowner
   WHERE p.oid = 'symphony.lookup_auth_session(bytea)'::regprocedure;
  IF function_owner IS NULL THEN
    RAISE EXCEPTION 'opaque session lookup function owner is unavailable';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname=function_owner AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'opaque session lookup owner must not bypass row security';
  END IF;
  EXECUTE 'DROP POLICY IF EXISTS auth_sessions_lookup_owner_select ON symphony.auth_sessions';
  EXECUTE format('CREATE POLICY auth_sessions_lookup_owner_select ON symphony.auth_sessions FOR SELECT TO %I USING (true)', function_owner);
  EXECUTE 'DROP POLICY auth_sessions_tenant_select_scope ON symphony.auth_sessions';
  EXECUTE format(
    'CREATE POLICY auth_sessions_tenant_select_scope ON symphony.auth_sessions AS RESTRICTIVE FOR SELECT TO PUBLIC USING (user_id IS NULL OR tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''') OR current_user = %L)',
    function_owner
  );
END
$migration$;

GRANT EXECUTE ON FUNCTION symphony.lookup_auth_session(BYTEA) TO symphony_app;

COMMENT ON FUNCTION symphony.lookup_auth_session(BYTEA) IS
  'WP5.3/WP4.2 opaque-token lookup owned by the migration role; FORCE RLS permits the trusted migration owner and app mutations remain tenant-scoped.';

COMMIT;
