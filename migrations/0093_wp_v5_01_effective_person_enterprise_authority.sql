-- WP-V5-01 R001: append-only, evidence-bound person-enterprise authority versions.
ALTER TABLE symphony.person_enterprise_relationships
  ADD CONSTRAINT person_enterprise_relationship_id_tenant_key UNIQUE (id, tenant_id);

CREATE TABLE symphony.person_enterprise_authority_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  relationship_id UUID NOT NULL,
  authority_version INTEGER NOT NULL CHECK (authority_version > 0),
  authority TEXT NOT NULL CHECK (length(trim(authority)) > 0),
  effective_from TIMESTAMPTZ NOT NULL,
  effective_until TIMESTAMPTZ,
  version_state TEXT NOT NULL CHECK (version_state IN ('active','revoked')),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  authority_source TEXT NOT NULL CHECK (length(trim(authority_source)) > 0),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  supersedes UUID,
  CONSTRAINT person_enterprise_auth_relationship_tenant_fk
    FOREIGN KEY (relationship_id, tenant_id) REFERENCES symphony.person_enterprise_relationships(id, tenant_id),
  CONSTRAINT person_enterprise_auth_actor_tenant_fk
    FOREIGN KEY (recorded_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  CONSTRAINT person_enterprise_auth_version_uq UNIQUE (tenant_id, relationship_id, authority_version),
  CONSTRAINT person_enterprise_auth_period_ck CHECK (effective_until IS NULL OR effective_until > effective_from),
  CONSTRAINT person_enterprise_auth_supersedes_fk FOREIGN KEY (supersedes) REFERENCES symphony.person_enterprise_authority_versions(id)
);
CREATE INDEX person_enterprise_auth_resolution_idx
  ON symphony.person_enterprise_authority_versions (tenant_id, relationship_id, authority_version DESC);

ALTER TABLE symphony.person_enterprise_authority_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.person_enterprise_authority_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY person_enterprise_authority_versions_tenant_admission
  ON symphony.person_enterprise_authority_versions FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY person_enterprise_authority_versions_tenant_scope
  ON symphony.person_enterprise_authority_versions AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
GRANT SELECT, INSERT ON symphony.person_enterprise_authority_versions TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.person_enterprise_authority_versions FROM symphony_app, PUBLIC;

CREATE FUNCTION symphony.assert_person_enterprise_authority_evidence_tenant() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM symphony.evidence_versions v
    JOIN symphony.evidence_items i ON i.id=v.evidence_item_id
    JOIN symphony.organizations o ON o.id=i.organization_id
    WHERE v.id=NEW.evidence_version_id AND o.tenant_id=NEW.tenant_id
  ) THEN
    RAISE EXCEPTION 'authority evidence version must belong to the relationship tenant' USING ERRCODE='23503';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER person_enterprise_authority_evidence_tenant
  BEFORE INSERT ON symphony.person_enterprise_authority_versions
  FOR EACH ROW EXECUTE FUNCTION symphony.assert_person_enterprise_authority_evidence_tenant();

-- Account/profile binding is a projection over an already verified account/person link.
-- It cannot create a person, membership, profile, enterprise, or tenant.
ALTER TABLE symphony.user_person_links
  ADD CONSTRAINT user_person_links_id_tenant_key UNIQUE (id, tenant_id);
CREATE TABLE symphony.identity_member_account_bindings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  binding_id UUID NOT NULL,
  binding_version INTEGER NOT NULL CHECK (binding_version > 0),
  user_person_link_id UUID NOT NULL,
  user_id UUID NOT NULL,
  person_id UUID NOT NULL,
  member_profile_id UUID NOT NULL,
  binding_state TEXT NOT NULL CHECK (binding_state IN ('active','revoked')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  supersedes UUID,
  CONSTRAINT identity_binding_link_fk FOREIGN KEY (user_person_link_id, tenant_id)
    REFERENCES symphony.user_person_links(id, tenant_id),
  CONSTRAINT identity_binding_user_fk FOREIGN KEY (user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  CONSTRAINT identity_binding_person_fk FOREIGN KEY (person_id, tenant_id) REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT identity_binding_profile_fk FOREIGN KEY (member_profile_id, tenant_id) REFERENCES symphony.member_operating_profiles(id, tenant_id),
  CONSTRAINT identity_binding_version_uq UNIQUE (tenant_id, binding_id, binding_version),
  CONSTRAINT identity_binding_supersedes_fk FOREIGN KEY (supersedes) REFERENCES symphony.identity_member_account_bindings(id)
);
CREATE UNIQUE INDEX identity_member_account_one_active_binding
  ON symphony.identity_member_account_bindings (tenant_id, user_id) WHERE binding_state='active';
ALTER TABLE symphony.identity_member_account_bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.identity_member_account_bindings FORCE ROW LEVEL SECURITY;
CREATE POLICY identity_member_account_bindings_tenant_admission
  ON symphony.identity_member_account_bindings FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY identity_member_account_bindings_tenant_scope
  ON symphony.identity_member_account_bindings AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
GRANT SELECT, INSERT ON symphony.identity_member_account_bindings TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.identity_member_account_bindings FROM symphony_app, PUBLIC;
