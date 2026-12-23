BEGIN;

CREATE FUNCTION symphony.guard_wp504_object_registry_tenant() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM symphony.evidence_versions version
    JOIN symphony.evidence_items item ON item.id=version.evidence_item_id
    JOIN symphony.organizations organization ON organization.id=item.organization_id
    JOIN symphony.users actor ON actor.id=NEW.registered_by
    WHERE version.id=NEW.evidence_version_id AND organization.tenant_id=NEW.tenant_id AND actor.tenant_id=NEW.tenant_id) THEN
    RAISE EXCEPTION 'evidence object registry tenant boundary failed' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_object_registry_tenant_guard BEFORE INSERT ON symphony.evidence_object_registry FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_object_registry_tenant();

CREATE FUNCTION symphony.guard_wp504_integrity_tenant() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM symphony.evidence_object_registry registry JOIN symphony.users actor ON actor.id=NEW.checked_by
    WHERE registry.id=NEW.object_registry_id AND registry.tenant_id=NEW.tenant_id
      AND registry.evidence_version_id=NEW.evidence_version_id AND actor.tenant_id=NEW.tenant_id) THEN
    RAISE EXCEPTION 'evidence integrity check tenant boundary failed' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_integrity_checks_tenant_guard BEFORE INSERT ON symphony.evidence_integrity_checks FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_integrity_tenant();

CREATE FUNCTION symphony.guard_wp504_custody_tenant() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM symphony.evidence_integrity_checks check_row JOIN symphony.users actor ON actor.id=NEW.actor_user_id
    WHERE check_row.id=NEW.integrity_check_id AND check_row.tenant_id=NEW.tenant_id
      AND check_row.evidence_version_id=NEW.evidence_version_id AND check_row.result=NEW.result AND actor.tenant_id=NEW.tenant_id) THEN
    RAISE EXCEPTION 'evidence custody tenant boundary failed' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_custody_events_tenant_guard BEFORE INSERT ON symphony.evidence_custody_events FOR EACH ROW EXECUTE FUNCTION symphony.guard_wp504_custody_tenant();

COMMIT;

REVOKE ALL ON FUNCTION symphony.guard_wp504_object_registry_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_integrity_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_custody_tenant() FROM PUBLIC, symphony_app;
