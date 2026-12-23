BEGIN;

CREATE FUNCTION symphony.guard_evidence_discrepancy_verifier_organization()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE subject_organization_id uuid;
DECLARE verifier_organization_id uuid;
BEGIN
  IF NEW.verifier_kind = 'cooperative_internal' THEN RETURN NEW; END IF;
  SELECT item.organization_id INTO subject_organization_id FROM symphony.evidence_items item WHERE item.id=NEW.evidence_item_id;
  SELECT mandate.verifier_organization_id INTO verifier_organization_id
    FROM symphony.evidence_verifier_mandates mandate WHERE mandate.id=NEW.verifier_mandate_id;
  IF NEW.verifier_kind='institution_independent' AND verifier_organization_id IS DISTINCT FROM subject_organization_id THEN
    RAISE EXCEPTION 'institution-independent verifier seat must belong to the institution assigning the workflow' USING ERRCODE = '42501';
  END IF;
  IF NEW.verifier_kind='vvb_external' AND verifier_organization_id IS NOT DISTINCT FROM subject_organization_id THEN
    RAISE EXCEPTION 'external VVB seat must belong to a separate verifier organization' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER evidence_discrepancies_verifier_organization_guard
  BEFORE INSERT ON symphony.evidence_discrepancies
  FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_discrepancy_verifier_organization();

CREATE FUNCTION symphony.guard_evidence_discrepancy_event_organization()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE discrepancy symphony.evidence_discrepancies%ROWTYPE;
DECLARE subject_organization_id uuid;
DECLARE verifier_organization_id uuid;
BEGIN
  IF NEW.actor_kind NOT IN ('institution_independent','vvb_external') THEN RETURN NEW; END IF;
  SELECT * INTO discrepancy FROM symphony.evidence_discrepancies WHERE id=NEW.discrepancy_id AND tenant_id=NEW.tenant_id;
  SELECT item.organization_id INTO subject_organization_id FROM symphony.evidence_items item WHERE item.id=discrepancy.evidence_item_id;
  SELECT mandate.verifier_organization_id INTO verifier_organization_id
    FROM symphony.evidence_verifier_mandates mandate WHERE mandate.id=NEW.actor_mandate_id;
  IF NEW.actor_kind='institution_independent' AND verifier_organization_id IS DISTINCT FROM subject_organization_id THEN
    RAISE EXCEPTION 'institution-independent reviewer must act through the institution-assigned seat' USING ERRCODE = '42501';
  END IF;
  IF NEW.actor_kind='vvb_external' AND verifier_organization_id IS NOT DISTINCT FROM subject_organization_id THEN
    RAISE EXCEPTION 'external VVB reviewer must act through a separate verifier organization' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER evidence_discrepancy_events_verifier_organization_guard
  BEFORE INSERT ON symphony.evidence_discrepancy_events
  FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_discrepancy_event_organization();

REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_verifier_organization() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_event_organization() FROM PUBLIC, symphony_app;

COMMIT;
