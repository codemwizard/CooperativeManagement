BEGIN;

-- A VVB result is independent only when a current, scoped, non-conflicted
-- engagement is recorded. Cooperative capacity remains a separate authority.
CREATE TABLE symphony.evidence_verifier_mandates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  verifier_user_id UUID NOT NULL,
  verifier_organization_id UUID NOT NULL,
  mandate_ref TEXT NOT NULL,
  scope JSONB NOT NULL,
  granted_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ,
  independence_declared BOOLEAN NOT NULL,
  conflict_declared BOOLEAN NOT NULL,
  UNIQUE (id, tenant_id, verifier_user_id),
  FOREIGN KEY (verifier_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (verifier_organization_id, tenant_id) REFERENCES symphony.organizations(id, tenant_id),
  CHECK (length(trim(mandate_ref)) > 0),
  CHECK (jsonb_typeof(scope) = 'object'),
  CHECK (expires_at IS NULL OR expires_at > granted_at)
);

CREATE TABLE symphony.evidence_verifier_mandate_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES symphony.evidence_verifier_mandates(id),
  event_kind TEXT NOT NULL CHECK (event_kind IN ('revoked')),
  reason TEXT NOT NULL,
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  CHECK (length(trim(reason)) > 0)
);

CREATE TABLE symphony.evidence_discrepancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_item_id UUID NOT NULL,
  member_version_id UUID NOT NULL,
  verifier_version_id UUID NOT NULL,
  verifier_kind TEXT NOT NULL CHECK (verifier_kind IN ('cooperative_internal', 'independent_vvb')),
  verifier_user_id UUID NOT NULL,
  verifier_mandate_id UUID,
  discrepancy_scope TEXT NOT NULL,
  summary TEXT NOT NULL,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (evidence_item_id) REFERENCES symphony.evidence_items(id),
  FOREIGN KEY (member_version_id, evidence_item_id) REFERENCES symphony.evidence_versions(id, evidence_item_id),
  FOREIGN KEY (verifier_version_id, evidence_item_id) REFERENCES symphony.evidence_versions(id, evidence_item_id),
  FOREIGN KEY (verifier_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (verifier_mandate_id, tenant_id, verifier_user_id)
    REFERENCES symphony.evidence_verifier_mandates(id, tenant_id, verifier_user_id),
  CHECK (member_version_id <> verifier_version_id),
  CHECK (length(trim(discrepancy_scope)) > 0),
  CHECK (length(trim(summary)) > 0),
  CHECK ((verifier_kind = 'cooperative_internal' AND verifier_mandate_id IS NULL)
      OR (verifier_kind = 'independent_vvb' AND verifier_mandate_id IS NOT NULL)),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.evidence_discrepancy_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discrepancy_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'investigating', 'partially_resolved', 'resolved', 'unresolved')),
  outcome TEXT CHECK (outcome IN ('member_supported', 'verifier_supported', 'partially_supported', 'inconclusive')),
  rationale TEXT NOT NULL,
  resolution_authority_ref TEXT,
  evidence_version_ids UUID[] NOT NULL DEFAULT '{}',
  recorded_by_user_id UUID NOT NULL,
  actor_kind TEXT NOT NULL CHECK (actor_kind IN ('member', 'cooperative_internal', 'independent_vvb')),
  actor_mandate_id UUID,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (discrepancy_id, tenant_id) REFERENCES symphony.evidence_discrepancies(id, tenant_id),
  FOREIGN KEY (recorded_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (actor_mandate_id, tenant_id, recorded_by_user_id)
    REFERENCES symphony.evidence_verifier_mandates(id, tenant_id, verifier_user_id),
  CHECK (length(trim(rationale)) > 0),
  CHECK ((status IN ('open', 'investigating') AND outcome IS NULL)
      OR (status IN ('partially_resolved', 'resolved', 'unresolved') AND outcome IS NOT NULL)),
  CHECK (status NOT IN ('partially_resolved', 'resolved', 'unresolved') OR length(trim(COALESCE(resolution_authority_ref, ''))) > 0),
  CHECK ((actor_kind = 'independent_vvb' AND actor_mandate_id IS NOT NULL)
       OR (actor_kind <> 'independent_vvb' AND actor_mandate_id IS NULL))
);

CREATE FUNCTION symphony.guard_evidence_discrepancy_event_actor()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE discrepancy symphony.evidence_discrepancies%ROWTYPE;
DECLARE mandate symphony.evidence_verifier_mandates%ROWTYPE;
BEGIN
  SELECT * INTO discrepancy FROM symphony.evidence_discrepancies
  WHERE id = NEW.discrepancy_id AND tenant_id = NEW.tenant_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'discrepancy is unavailable in the active tenant' USING ERRCODE = '42501'; END IF;
  IF NEW.actor_kind = 'member' THEN
    IF NOT EXISTS (SELECT 1 FROM symphony.evidence_versions WHERE id=discrepancy.member_version_id AND supplier_user_id=NEW.recorded_by_user_id) THEN
      RAISE EXCEPTION 'member discrepancy actor must be the member who submitted the assertion' USING ERRCODE = '42501';
    END IF;
  ELSIF NEW.actor_kind = 'cooperative_internal' THEN
    IF NOT EXISTS (
      SELECT 1 FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id
      JOIN symphony.capacity_grants capacity ON capacity.organization_id=organization.id
      WHERE item.id=discrepancy.evidence_item_id AND organization.tenant_id=NEW.tenant_id
        AND capacity.user_id=NEW.recorded_by_user_id AND capacity.capacity_type='internal_verifier' AND capacity.revoked_at IS NULL
    ) THEN RAISE EXCEPTION 'cooperative reviewer lacks active internal_verifier capacity' USING ERRCODE = '42501'; END IF;
  ELSE
    SELECT * INTO mandate FROM symphony.evidence_verifier_mandates WHERE id=NEW.actor_mandate_id
      AND tenant_id=NEW.tenant_id AND verifier_user_id=NEW.recorded_by_user_id;
    IF NOT FOUND OR mandate.independence_declared IS NOT TRUE OR mandate.conflict_declared IS NOT FALSE
      OR EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id=mandate.id AND event.event_kind='revoked')
      OR mandate.granted_at>NEW.recorded_at OR (mandate.expires_at IS NOT NULL AND mandate.expires_at<=NEW.recorded_at)
      OR NOT (mandate.scope @> jsonb_build_object('evidenceItemId',discrepancy.evidence_item_id::text)) THEN
      RAISE EXCEPTION 'VVB reviewer requires a current, in-scope, independent, non-conflicted mandate' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER evidence_discrepancy_event_actor_guard
  BEFORE INSERT ON symphony.evidence_discrepancy_events
  FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_discrepancy_event_actor();

CREATE FUNCTION symphony.guard_evidence_discrepancy_verifier()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE mandate symphony.evidence_verifier_mandates%ROWTYPE;
BEGIN
  IF NEW.verifier_kind = 'cooperative_internal' THEN
    IF NOT EXISTS (
      SELECT 1 FROM symphony.evidence_items item
      JOIN symphony.organizations organization ON organization.id = item.organization_id
      JOIN symphony.capacity_grants capacity ON capacity.organization_id = organization.id
      WHERE item.id = NEW.evidence_item_id AND organization.tenant_id = NEW.tenant_id
        AND capacity.user_id = NEW.verifier_user_id AND capacity.capacity_type = 'internal_verifier'
        AND capacity.revoked_at IS NULL
    ) THEN RAISE EXCEPTION 'cooperative discrepancy verifier lacks active internal_verifier capacity' USING ERRCODE = '42501'; END IF;
  ELSE
    SELECT * INTO mandate FROM symphony.evidence_verifier_mandates
    WHERE id = NEW.verifier_mandate_id AND tenant_id = NEW.tenant_id AND verifier_user_id = NEW.verifier_user_id;
    IF NOT FOUND OR mandate.independence_declared IS NOT TRUE OR mandate.conflict_declared IS NOT FALSE
       OR EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id = mandate.id AND event.event_kind = 'revoked')
       OR mandate.granted_at > NEW.opened_at
       OR (mandate.expires_at IS NOT NULL AND mandate.expires_at <= NEW.opened_at)
       OR NOT (mandate.scope @> jsonb_build_object('evidenceItemId', NEW.evidence_item_id::text)) THEN
      RAISE EXCEPTION 'VVB discrepancy verifier requires a current, in-scope, independent, non-conflicted mandate' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER evidence_discrepancies_verifier_guard
  BEFORE INSERT ON symphony.evidence_discrepancies
  FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_discrepancy_verifier();

CREATE TRIGGER evidence_discrepancies_append_only
  BEFORE UPDATE OR DELETE ON symphony.evidence_discrepancies
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_append_only_mutation();
CREATE TRIGGER evidence_discrepancy_events_append_only
  BEFORE UPDATE OR DELETE ON symphony.evidence_discrepancy_events
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_append_only_mutation();
CREATE TRIGGER evidence_verifier_mandates_append_only
  BEFORE UPDATE OR DELETE ON symphony.evidence_verifier_mandates
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_append_only_mutation();
CREATE TRIGGER evidence_verifier_mandate_events_append_only
  BEFORE UPDATE OR DELETE ON symphony.evidence_verifier_mandate_events
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_append_only_mutation();

ALTER TABLE symphony.evidence_verifier_mandates ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_verifier_mandates FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_verifier_mandates_tenant_select ON symphony.evidence_verifier_mandates
  FOR SELECT TO symphony_app USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
ALTER TABLE symphony.evidence_verifier_mandate_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_verifier_mandate_events FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_verifier_mandate_events_tenant_select ON symphony.evidence_verifier_mandate_events
  FOR SELECT TO symphony_app USING (EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandates mandate
    WHERE mandate.id = mandate_id AND mandate.tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')));

ALTER TABLE symphony.evidence_discrepancies ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_discrepancies FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_discrepancies_tenant_access ON symphony.evidence_discrepancies
  FOR ALL TO symphony_app
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

ALTER TABLE symphony.evidence_discrepancy_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_discrepancy_events FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_discrepancy_events_tenant_access ON symphony.evidence_discrepancy_events
  FOR ALL TO symphony_app
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

GRANT SELECT ON symphony.evidence_verifier_mandates TO symphony_app;
GRANT SELECT ON symphony.evidence_verifier_mandate_events TO symphony_app;
GRANT SELECT, INSERT ON symphony.evidence_discrepancies, symphony.evidence_discrepancy_events TO symphony_app;

COMMENT ON TABLE symphony.evidence_discrepancies IS
  'Append-only competing member and verifier evidence versions. Cooperative internal verification and independent VVB verification remain distinct.';
COMMENT ON TABLE symphony.evidence_discrepancy_events IS
  'Append-only investigation and resolution history; all competing versions remain retained.';
COMMENT ON TABLE symphony.evidence_verifier_mandates IS
  'Append-only external VVB engagement mandates. A role label alone cannot confer independent verification.';

REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_event_actor() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_verifier() FROM PUBLIC, symphony_app;

COMMIT;
