BEGIN;

CREATE FUNCTION symphony.validate_input_application_capture() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE evidence_tenant UUID;
BEGIN
  SELECT organization.tenant_id INTO evidence_tenant
    FROM symphony.evidence_versions version
    JOIN symphony.evidence_items item ON item.id=version.evidence_item_id
    JOIN symphony.organizations organization ON organization.id=item.organization_id
   WHERE version.id=NEW.evidence_version_id;
  IF evidence_tenant IS DISTINCT FROM NEW.tenant_id THEN
    RAISE EXCEPTION 'input application evidence version must belong to the application tenant';
  END IF;
  IF NEW.field_activity_revision=1 THEN
    IF NOT EXISTS (SELECT 1 FROM symphony.activities activity WHERE activity.id=NEW.field_activity_id AND activity.tenant_id=NEW.tenant_id
      AND activity.quantity=NEW.quantity AND activity.unit=NEW.unit AND activity.evidence_ref=NEW.evidence_reference) THEN
      RAISE EXCEPTION 'input application must match the exact initial field activity revision';
    END IF;
  ELSIF NOT EXISTS (SELECT 1 FROM symphony.activity_revisions revision WHERE revision.activity_id=NEW.field_activity_id
      AND revision.tenant_id=NEW.tenant_id AND revision.revision_number=NEW.field_activity_revision
      AND revision.quantity=NEW.quantity AND revision.unit=NEW.unit AND revision.evidence_ref=NEW.evidence_reference) THEN
    RAISE EXCEPTION 'input application must match an exact field activity revision';
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER input_applications_exact_capture_guard BEFORE INSERT ON symphony.input_applications
FOR EACH ROW EXECUTE FUNCTION symphony.validate_input_application_capture();
REVOKE ALL ON FUNCTION symphony.validate_input_application_capture() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.validate_input_application_capture() TO symphony_app;

COMMIT;
