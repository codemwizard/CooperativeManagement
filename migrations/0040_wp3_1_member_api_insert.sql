-- D-24's member-add path cannot receive table INSERT: that would let the
-- ordinary runtime role write an active membership and bypass WP2.6 freezes.
-- Give one SECURITY DEFINER function a bounded INSERT capability instead.
GRANT SELECT ON symphony.organizations, symphony.persons,
  symphony.enrolment_sessions, symphony.consent_records, symphony.users TO symphony_outbox_writer;
GRANT SELECT, INSERT ON symphony.organization_memberships TO symphony_outbox_writer;

DO $policy$
DECLARE
  table_name text;
  owner_name name;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'organization_memberships','organizations','persons','enrolment_sessions','consent_records','users'
  ] LOOP
    SELECT pg_get_userbyid(c.relowner)::name INTO owner_name
      FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
     WHERE n.nspname='symphony' AND c.relname=table_name;
    EXECUTE format(
      'ALTER POLICY %I ON symphony.%I TO symphony_app, symphony_outbox_writer, %I',
      table_name || '_tenant_admission', table_name, owner_name
    );
  END LOOP;
END
$policy$;

GRANT CREATE ON SCHEMA symphony TO symphony_outbox_writer;
SET LOCAL ROLE symphony_outbox_writer;
CREATE FUNCTION symphony.create_pending_member_membership(
  p_membership_id uuid,
  p_tenant_id uuid,
  p_organization_id uuid,
  p_person_id uuid,
  p_actor_user_id uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, symphony
AS $function$
DECLARE
  tenant_context text;
BEGIN
  tenant_context := NULLIF(current_setting('app.tenant_id', true), '');
  IF p_membership_id IS NULL OR p_tenant_id IS NULL OR p_organization_id IS NULL
     OR p_person_id IS NULL OR p_actor_user_id IS NULL
     OR tenant_context IS NULL OR tenant_context <> p_tenant_id::text THEN
    RAISE EXCEPTION 'active tenant context is required' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM symphony.enrolment_sessions e
    JOIN symphony.organizations o ON o.id=e.organization_id AND o.tenant_id=e.tenant_id
    WHERE e.tenant_id=p_tenant_id AND e.enroller_user_id=p_actor_user_id
      AND e.organization_id=p_organization_id AND e.started_at<=transaction_timestamp()
      AND e.closed_at IS NULL AND o.organization_kind='cooperative'
  ) OR NOT EXISTS (
    SELECT 1 FROM symphony.persons p
    JOIN symphony.organizations o ON o.id=p_organization_id AND o.tenant_id=p.tenant_id
    WHERE p.id=p_person_id AND p.tenant_id=p_tenant_id AND o.organization_kind='cooperative'
  ) OR NOT EXISTS (
    SELECT 1 FROM symphony.consent_records c
    JOIN symphony.persons p ON p.id=c.person_id AND p.tenant_id=p_tenant_id
    WHERE c.person_id=p_person_id AND c.purpose='cooperative_record_keeping'
      AND c.lawful_basis='consent' AND c.withdrawn_at IS NULL
  ) THEN
    RAISE EXCEPTION 'member creation authority or consent is unavailable' USING ERRCODE = '42501';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(
    'member-membership:' || p_tenant_id::text || ':' || p_organization_id::text || ':' || p_person_id::text, 0
  ));
  IF EXISTS (
    SELECT 1 FROM symphony.organization_memberships m
    WHERE m.tenant_id=p_tenant_id AND m.organization_id=p_organization_id AND m.person_id=p_person_id
      AND m.status IN ('pending','active') AND m.ended_at IS NULL
  ) THEN
    RAISE EXCEPTION 'membership already exists' USING ERRCODE = '23505';
  END IF;
  INSERT INTO symphony.organization_memberships
    (id,tenant_id,organization_id,person_id,status,joined_at,source_ref)
  VALUES (p_membership_id,p_tenant_id,p_organization_id,p_person_id,'pending',transaction_timestamp(),'D-24-member-api');
  RETURN p_membership_id;
END
$function$;
REVOKE ALL ON FUNCTION symphony.create_pending_member_membership(uuid,uuid,uuid,uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.create_pending_member_membership(uuid,uuid,uuid,uuid,uuid) TO symphony_app;
COMMENT ON FUNCTION symphony.create_pending_member_membership(uuid,uuid,uuid,uuid,uuid) IS
  'D-24 pending-only member creation. Validates tenant, active enrolment, cooperative identity and consent; application has EXECUTE only and no membership table DML.';
RESET ROLE;
REVOKE CREATE ON SCHEMA symphony FROM symphony_outbox_writer;
