BEGIN;

CREATE OR REPLACE FUNCTION symphony.guard_evidence_discrepancy_event_actor()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE discrepancy symphony.evidence_discrepancies%ROWTYPE;
DECLARE mandate symphony.evidence_verifier_mandates%ROWTYPE;
BEGIN
  SELECT * INTO discrepancy FROM symphony.evidence_discrepancies
  WHERE id = NEW.discrepancy_id AND tenant_id = NEW.tenant_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'discrepancy is unavailable in the active tenant' USING ERRCODE = '42501'; END IF;
  IF NEW.actor_kind = 'member' THEN
    IF NEW.status NOT IN ('open', 'investigating') OR NOT EXISTS (
      SELECT 1 FROM symphony.evidence_versions WHERE id=discrepancy.member_version_id AND supplier_user_id=NEW.recorded_by_user_id
    ) THEN RAISE EXCEPTION 'member may respond to a discrepancy but cannot resolve it' USING ERRCODE = '42501'; END IF;
  ELSIF NEW.actor_kind = 'cooperative_internal' THEN
    IF NOT EXISTS (
      SELECT 1 FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id
      JOIN symphony.capacity_grants capacity ON capacity.organization_id=organization.id
      WHERE item.id=discrepancy.evidence_item_id AND organization.tenant_id=NEW.tenant_id
        AND capacity.user_id=NEW.recorded_by_user_id AND capacity.capacity_type='internal_verifier'
        AND capacity.active_from<=NEW.recorded_at AND (capacity.expires_at IS NULL OR capacity.expires_at>NEW.recorded_at)
        AND capacity.revoked_at IS NULL
    ) THEN RAISE EXCEPTION 'cooperative reviewer lacks active internal_verifier capacity' USING ERRCODE = '42501'; END IF;
  ELSE
    SELECT * INTO mandate FROM symphony.evidence_verifier_mandates WHERE id=NEW.actor_mandate_id
      AND tenant_id=NEW.tenant_id AND verifier_user_id=NEW.recorded_by_user_id AND seat_kind=NEW.actor_kind;
    IF NOT FOUND OR mandate.independence_declared IS NOT TRUE OR mandate.conflict_declared IS NOT FALSE
      OR EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id=mandate.id AND event.event_kind='revoked')
      OR mandate.granted_at>NEW.recorded_at OR (mandate.expires_at IS NOT NULL AND mandate.expires_at<=NEW.recorded_at)
      OR NOT (mandate.scope @> jsonb_build_object('evidenceItemId',discrepancy.evidence_item_id::text)) THEN
      RAISE EXCEPTION 'independent reviewer requires a current, in-scope, independent, non-conflicted engagement mandate' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION symphony.guard_evidence_discrepancy_event_actor() IS
  'Members may submit responses but cannot resolve discrepancies. Cooperative capacity and independent engagement mandates remain separate authorities.';

COMMIT;
