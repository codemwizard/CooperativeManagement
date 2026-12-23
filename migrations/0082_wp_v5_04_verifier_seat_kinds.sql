BEGIN;

ALTER TABLE symphony.evidence_verifier_mandates
  ADD COLUMN seat_kind TEXT NOT NULL CHECK (seat_kind IN ('institution_independent', 'vvb_external'));

ALTER TABLE symphony.evidence_discrepancies
  DROP CONSTRAINT evidence_discrepancies_verifier_kind_check,
  ADD CONSTRAINT evidence_discrepancies_verifier_kind_check
    CHECK (verifier_kind IN ('cooperative_internal', 'institution_independent', 'vvb_external')),
  DROP CONSTRAINT evidence_discrepancies_check1,
  ADD CONSTRAINT evidence_discrepancies_mandate_kind_check
    CHECK ((verifier_kind = 'cooperative_internal' AND verifier_mandate_id IS NULL)
        OR (verifier_kind IN ('institution_independent', 'vvb_external') AND verifier_mandate_id IS NOT NULL));

ALTER TABLE symphony.evidence_discrepancy_events
  DROP CONSTRAINT evidence_discrepancy_events_actor_kind_check,
  ADD CONSTRAINT evidence_discrepancy_events_actor_kind_check
    CHECK (actor_kind IN ('member', 'cooperative_internal', 'institution_independent', 'vvb_external')),
  DROP CONSTRAINT evidence_discrepancy_events_check2,
  ADD CONSTRAINT evidence_discrepancy_events_actor_mandate_check
    CHECK ((actor_kind IN ('institution_independent', 'vvb_external') AND actor_mandate_id IS NOT NULL)
        OR (actor_kind IN ('member', 'cooperative_internal') AND actor_mandate_id IS NULL));

CREATE OR REPLACE FUNCTION symphony.guard_evidence_discrepancy_event_actor()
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
      RAISE EXCEPTION 'independent verifier requires a current, in-scope, independent, non-conflicted engagement mandate' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION symphony.guard_evidence_discrepancy_verifier()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
DECLARE mandate symphony.evidence_verifier_mandates%ROWTYPE;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM symphony.evidence_versions WHERE id=NEW.verifier_version_id AND supplier_user_id=NEW.verifier_user_id) THEN
    RAISE EXCEPTION 'verifier observation must be authored by the attributed verifier' USING ERRCODE = '42501';
  END IF;
  IF NEW.verifier_kind = 'cooperative_internal' THEN
    IF NOT EXISTS (
      SELECT 1 FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id
      JOIN symphony.capacity_grants capacity ON capacity.organization_id=organization.id
      WHERE item.id=NEW.evidence_item_id AND organization.tenant_id=NEW.tenant_id
        AND capacity.user_id=NEW.verifier_user_id AND capacity.capacity_type='internal_verifier'
        AND capacity.active_from<=NEW.opened_at AND (capacity.expires_at IS NULL OR capacity.expires_at>NEW.opened_at)
        AND capacity.revoked_at IS NULL
    ) THEN RAISE EXCEPTION 'cooperative discrepancy verifier lacks active internal_verifier capacity' USING ERRCODE = '42501'; END IF;
  ELSE
    SELECT * INTO mandate FROM symphony.evidence_verifier_mandates
    WHERE id=NEW.verifier_mandate_id AND tenant_id=NEW.tenant_id AND verifier_user_id=NEW.verifier_user_id AND seat_kind=NEW.verifier_kind;
    IF NOT FOUND OR mandate.independence_declared IS NOT TRUE OR mandate.conflict_declared IS NOT FALSE
      OR EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id=mandate.id AND event.event_kind='revoked')
      OR mandate.granted_at>NEW.opened_at OR (mandate.expires_at IS NOT NULL AND mandate.expires_at<=NEW.opened_at)
      OR NOT (mandate.scope @> jsonb_build_object('evidenceItemId',NEW.evidence_item_id::text)) THEN
      RAISE EXCEPTION 'independent verifier requires a current, in-scope, independent, non-conflicted engagement mandate' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

COMMIT;
