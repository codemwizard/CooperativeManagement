BEGIN;

CREATE TABLE symphony.evidence_retention_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_item_id UUID NOT NULL REFERENCES symphony.evidence_items(id),
  policy_ref TEXT NOT NULL CHECK (length(trim(policy_ref)) BETWEEN 1 AND 300),
  policy_version TEXT NOT NULL CHECK (length(trim(policy_version)) BETWEEN 1 AND 120),
  retention_until TIMESTAMPTZ NOT NULL,
  disposition TEXT NOT NULL CHECK (disposition IN ('retain', 'delete_object')),
  legal_hold BOOLEAN NOT NULL DEFAULT FALSE,
  legal_hold_ref TEXT,
  authority_ref TEXT NOT NULL CHECK (length(trim(authority_ref)) BETWEEN 1 AND 500),
  configured_by UUID NOT NULL REFERENCES symphony.users(id),
  configured_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  CHECK ((legal_hold AND length(trim(COALESCE(legal_hold_ref,''))) > 0) OR (NOT legal_hold AND legal_hold_ref IS NULL))
);

CREATE TABLE symphony.evidence_retention_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  control_id UUID NOT NULL REFERENCES symphony.evidence_retention_controls(id),
  evidence_item_id UUID NOT NULL REFERENCES symphony.evidence_items(id),
  evaluated_by UUID NOT NULL REFERENCES symphony.users(id),
  outcome TEXT NOT NULL CHECK (outcome IN ('not_due', 'legal_hold', 'expired_retained', 'disposition_pending')),
  policy_ref TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE symphony.evidence_retention_disposition_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evaluation_id UUID NOT NULL REFERENCES symphony.evidence_retention_evaluations(id),
  evidence_item_id UUID NOT NULL REFERENCES symphony.evidence_items(id),
  object_registry_id UUID NOT NULL REFERENCES symphony.evidence_object_registry(id),
  action TEXT NOT NULL CHECK (action = 'delete_object'),
  result TEXT NOT NULL CHECK (result IN ('completed', 'failed')),
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE FUNCTION symphony.reject_wp504_retention_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'evidence retention controls and audit records are append-only'; END $$;
CREATE TRIGGER evidence_retention_controls_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_retention_controls FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_retention_mutation();
CREATE TRIGGER evidence_retention_evaluations_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_retention_evaluations FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_retention_mutation();
CREATE TRIGGER evidence_retention_disposition_events_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_retention_disposition_events FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_retention_mutation();

CREATE FUNCTION symphony.guard_wp504_retention_control() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog,symphony AS $$
DECLARE subject_organization_id UUID;
BEGIN
  SELECT item.organization_id INTO subject_organization_id FROM symphony.evidence_items item
    JOIN symphony.organizations organization ON organization.id=item.organization_id
   WHERE item.id=NEW.evidence_item_id AND organization.tenant_id=NEW.tenant_id;
  IF NOT FOUND OR NOT EXISTS (SELECT 1 FROM symphony.capacity_grants capacity
    WHERE capacity.user_id=NEW.configured_by AND capacity.organization_id=subject_organization_id
      AND capacity.capacity_type='evidence_retention_officer' AND capacity.source_ref=NEW.authority_ref
      AND capacity.revoked_at IS NULL AND capacity.active_from<=NEW.configured_at
      AND (capacity.expires_at IS NULL OR capacity.expires_at>NEW.configured_at)) THEN
    RAISE EXCEPTION 'evidence retention control lacks an active authorized policy setter' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_retention_controls_authority_guard BEFORE INSERT ON symphony.evidence_retention_controls FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_retention_control();

CREATE FUNCTION symphony.guard_wp504_retention_tenant() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog,symphony AS $$
BEGIN
  IF TG_TABLE_NAME='evidence_retention_evaluations' THEN
    IF NOT EXISTS (SELECT 1 FROM symphony.evidence_retention_controls control JOIN symphony.users actor ON actor.id=NEW.evaluated_by
      WHERE control.id=NEW.control_id AND control.tenant_id=NEW.tenant_id AND control.evidence_item_id=NEW.evidence_item_id AND actor.tenant_id=NEW.tenant_id) THEN
      RAISE EXCEPTION 'retention evaluation tenant boundary failed' USING ERRCODE='42501';
    END IF;
  ELSE
    IF NOT EXISTS (SELECT 1 FROM symphony.evidence_retention_evaluations evaluation
      JOIN symphony.evidence_object_registry registry ON registry.id=NEW.object_registry_id
      JOIN symphony.users actor ON actor.id=NEW.actor_user_id
      WHERE evaluation.id=NEW.evaluation_id AND evaluation.tenant_id=NEW.tenant_id
        AND evaluation.evidence_item_id=NEW.evidence_item_id AND registry.tenant_id=NEW.tenant_id
        AND registry.evidence_version_id IN (SELECT version.id FROM symphony.evidence_versions version WHERE version.evidence_item_id=NEW.evidence_item_id)
        AND actor.tenant_id=NEW.tenant_id AND evaluation.outcome='disposition_pending') THEN
      RAISE EXCEPTION 'retention disposition tenant boundary failed' USING ERRCODE='42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_retention_evaluations_tenant_guard BEFORE INSERT ON symphony.evidence_retention_evaluations FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_retention_tenant();
CREATE TRIGGER evidence_retention_dispositions_tenant_guard BEFORE INSERT ON symphony.evidence_retention_disposition_events FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_retention_tenant();

DO $$ DECLARE table_name TEXT; BEGIN
  FOREACH table_name IN ARRAY ARRAY['evidence_retention_controls','evidence_retention_evaluations','evidence_retention_disposition_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY',table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY',table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting(''app.tenant_id'',true),'''')) WITH CHECK (tenant_id::text=NULLIF(current_setting(''app.tenant_id'',true),''''))',table_name||'_tenant_scope',table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app USING (true) WITH CHECK (true)',table_name||'_app_admission',table_name);
  END LOOP;
END $$;
GRANT SELECT,INSERT ON symphony.evidence_retention_controls,symphony.evidence_retention_evaluations,symphony.evidence_retention_disposition_events TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.evidence_retention_controls,symphony.evidence_retention_evaluations,symphony.evidence_retention_disposition_events FROM symphony_app,PUBLIC;

REVOKE ALL ON FUNCTION symphony.reject_wp504_retention_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_retention_control() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_retention_tenant() FROM PUBLIC, symphony_app;
COMMIT;
