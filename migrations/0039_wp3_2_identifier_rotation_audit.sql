-- Durable, non-identifying completion evidence for tenant-scoped blind-index rotation.
CREATE TABLE symphony.identifier_index_rotation_audit (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  tenant_fk uuid REFERENCES symphony.tenants(id) ON DELETE SET NULL,
  retiring_key_version text NOT NULL CHECK (length(retiring_key_version) BETWEEN 1 AND 128),
  active_key_version text NOT NULL CHECK (length(active_key_version) BETWEEN 1 AND 128),
  rows_reindexed integer NOT NULL CHECK (rows_reindexed >= 0),
  batch_count integer NOT NULL CHECK (batch_count >= 1),
  executing_db_role name NOT NULL DEFAULT current_user,
  completed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (tenant_fk IS NULL OR tenant_fk = tenant_id),
  CHECK (retiring_key_version <> active_key_version)
);

CREATE INDEX identifier_index_rotation_audit_tenant_time_idx
  ON symphony.identifier_index_rotation_audit(tenant_id, completed_at DESC);

ALTER TABLE symphony.identifier_index_rotation_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.identifier_index_rotation_audit FORCE ROW LEVEL SECURITY;
DO $audit_policy$
BEGIN
  EXECUTE format(
    'CREATE POLICY identifier_index_rotation_audit_tenant_admission ON symphony.identifier_index_rotation_audit FOR INSERT TO symphony_app, %I WITH CHECK (true)',
    current_user
  );
END;
$audit_policy$;
CREATE POLICY identifier_index_rotation_audit_tenant_scope
  ON symphony.identifier_index_rotation_audit AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
REVOKE ALL ON symphony.identifier_index_rotation_audit FROM PUBLIC;
GRANT INSERT ON symphony.identifier_index_rotation_audit TO symphony_app;
COMMENT ON TABLE symphony.identifier_index_rotation_audit IS
  'Append-only tenant-scoped proof that no blind-index rows remain under a retiring key version; contains only key versions, row/batch counts, database role and completion time.';
