-- WP4.2: grant a dedicated disposable-test purger exact tenant-scoped deletion,
-- deterministic fixture creation, and append-only success-audit insertion.
DO $wp4_2_role$
DECLARE
  table_name text;
  tenant_predicate text;
  relation_has_rls boolean;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'symphony_phase1_purger') THEN
    RAISE EXCEPTION 'WP4.2 requires the pre-provisioned symphony_phase1_purger role';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_roles r
    WHERE r.rolname = 'symphony_phase1_purger'
      AND (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolbypassrls OR r.rolinherit OR NOT r.rolcanlogin)
  ) OR EXISTS (
    SELECT 1 FROM pg_catalog.pg_auth_members m
    WHERE m.member = (SELECT oid FROM pg_catalog.pg_roles WHERE rolname = 'symphony_phase1_purger')
  ) THEN
    RAISE EXCEPTION 'WP4.2 purge role must be a restricted, non-inheriting LOGIN role';
  END IF;

  FOR table_name, tenant_predicate IN
    SELECT scope.table_name, scope.tenant_predicate FROM (VALUES
      ('acceptance_policies', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('acting_officer_appointment_endings', 'acting_officer_appointment_endings.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''') AND EXISTS (SELECT 1 FROM symphony.organizations o JOIN symphony.acting_officer_appointments a ON a.id = acting_officer_appointment_endings.appointment_id AND a.organization_id = acting_officer_appointment_endings.organization_id AND a.tenant_id = acting_officer_appointment_endings.tenant_id WHERE o.id = acting_officer_appointment_endings.organization_id AND o.tenant_id = acting_officer_appointment_endings.tenant_id)'),
      ('acting_officer_appointments', 'acting_officer_appointments.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''') AND EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = acting_officer_appointments.organization_id AND o.tenant_id = acting_officer_appointments.tenant_id)'),
      ('aggregate_states', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('appointments', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.persons p WHERE p.id = person_id AND p.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('approval_policies', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('authentication_events', 'EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('bylaw_documents', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('bylaw_provisions', 'EXISTS (SELECT 1 FROM symphony.bylaw_versions v JOIN symphony.bylaw_documents d ON d.id = v.bylaw_document_id JOIN symphony.organizations o ON o.id = d.organization_id WHERE v.id = bylaw_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND (confirmed_by_user_id IS NULL OR EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = confirmed_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')))'),
      ('bylaw_versions', 'EXISTS (SELECT 1 FROM symphony.bylaw_documents d JOIN symphony.organizations o ON o.id = d.organization_id WHERE d.id = bylaw_document_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('capacity_grants', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users g WHERE g.id = granted_by_user_id AND g.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND (source_event_id IS NULL OR EXISTS (SELECT 1 FROM symphony.domain_events e WHERE e.id = source_event_id AND e.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')))'),
      ('command_receipts', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('consent_records', 'EXISTS (SELECT 1 FROM symphony.persons p WHERE p.id = person_id AND p.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('delegations', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = delegator_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = delegatee_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('domain_events', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('duty_matrix_rows', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('enforcement_policies', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('enroller_assignments', 'EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = enroller_user_id AND u.tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)'),
      ('enrolment_handovers', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = outgoing_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = incoming_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('enrolment_sessions', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''') AND EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = enroller_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND (representative_person_id IS NULL OR EXISTS (SELECT 1 FROM symphony.persons p WHERE p.id = representative_person_id AND p.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')))'),
      ('event_outbox', 'EXISTS (SELECT 1 FROM symphony.domain_events e WHERE e.id = event_id AND e.tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)'),
      ('evidence_admissions', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = admitted_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_disputes', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = raised_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_items', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_relationships', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = source_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = target_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_requirement_links', 'EXISTS (SELECT 1 FROM symphony.evidence_items i JOIN symphony.organizations o ON o.id = i.organization_id WHERE i.id = evidence_item_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_support_items', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('evidence_versions', 'EXISTS (SELECT 1 FROM symphony.evidence_items i JOIN symphony.organizations o ON o.id = i.organization_id WHERE i.id = evidence_item_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = supplier_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND (collector_user_id IS NULL OR EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = collector_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')))'),
      ('institutional_role_assignments', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('meeting_rules', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('membership_rules', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('observation_attestations', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = attested_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('organization_enrollment', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = initiator_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('organization_identifiers', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('organization_memberships', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('organization_requirements', 'EXISTS (SELECT 1 FROM symphony.organizations o WHERE o.id = organization_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('organizations', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('password_credentials', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('person_identifiers', 'EXISTS (SELECT 1 FROM symphony.persons p WHERE p.id = person_id AND p.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('person_pii_vault', 'EXISTS (SELECT 1 FROM symphony.persons p WHERE p.id = person_id AND p.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('persons', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('platform_checks', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = checked_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('precedence_policies', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('programme_manager_scopes', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('reconciliation_inbox', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('reconciliation_inbox_access_audit', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('reconciliation_takeover_assignments', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('record_approvals', 'EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id = v.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE v.id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = approved_by_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('requirement_definitions', 'cooperative_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('resolution_class_rules', 'organization_id = ANY(ARRAY(SELECT id FROM symphony.organizations WHERE tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid))'),
      ('ta_scope_delegations', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('temporary_credentials', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('cooperative_transaction_evidence', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('user_person_links', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('user_role_assignments', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''') AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('users', 'tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')'),
      ('verification_assignments', 'EXISTS (SELECT 1 FROM symphony.evidence_items i JOIN symphony.organizations o ON o.id = i.organization_id WHERE i.id = evidence_item_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items vi ON vi.id = v.evidence_item_id JOIN symphony.organizations vo ON vo.id = vi.organization_id WHERE v.id = evidence_version_id AND vo.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) AND EXISTS (SELECT 1 FROM symphony.users u WHERE u.id = assigned_to_user_id AND u.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))'),
      ('verification_finding_attributions', 'EXISTS (SELECT 1 FROM symphony.verification_findings f JOIN symphony.verification_assignments a ON a.id=f.assignment_id AND a.evidence_version_id=f.evidence_version_id JOIN symphony.evidence_items i ON i.id=a.evidence_item_id JOIN symphony.organizations o ON o.id=i.organization_id WHERE f.id=finding_id AND o.tenant_id=NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)'),
      ('verification_findings', 'EXISTS (SELECT 1 FROM symphony.verification_assignments a JOIN symphony.evidence_items i ON i.id = a.evidence_item_id JOIN symphony.organizations o ON o.id = i.organization_id WHERE a.id = assignment_id AND a.evidence_version_id = evidence_version_id AND o.tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))')
    ) AS scope(table_name, tenant_predicate)
  LOOP
    tenant_predicate := format(
      '(%s) AND NULLIF(current_setting(''app.tenant_id'', true), '''') = %L',
      tenant_predicate,
      'a1000000-0000-4000-8000-000000000001'
    );
    SELECT c.relrowsecurity INTO relation_has_rls
      FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname='symphony' AND c.relname=table_name;
    IF NOT relation_has_rls THEN
      EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
      EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
      -- These tables had no RLS before WP4.2. Preserve the pre-existing access
      -- policy for the app and migration role; the purger gets a separate scope.
      EXECUTE format('CREATE POLICY wp4_2_existing_role_access ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name, current_user);
    END IF;
    EXECUTE format('CREATE POLICY wp4_2_purger_tenant_scope ON symphony.%I FOR DELETE TO symphony_phase1_purger USING (%s)', table_name, tenant_predicate);
    EXECUTE format('CREATE POLICY wp4_2_purger_tenant_read ON symphony.%I FOR SELECT TO symphony_phase1_purger USING (%s)', table_name, tenant_predicate);
  END LOOP;
END
$wp4_2_role$;

ALTER TABLE symphony.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.tenants FORCE ROW LEVEL SECURITY;
CREATE POLICY wp4_2_existing_role_access ON symphony.tenants
  FOR ALL TO symphony_app, CURRENT_USER USING (true) WITH CHECK (true);
CREATE POLICY wp4_2_purger_tenant_read ON symphony.tenants
  FOR SELECT TO symphony_phase1_purger
  USING (
    id = 'a1000000-0000-4000-8000-000000000001'::uuid
    AND id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );
CREATE POLICY wp4_2_purger_seed_tenant ON symphony.tenants
  FOR INSERT TO symphony_phase1_purger
  WITH CHECK (
    id = 'a1000000-0000-4000-8000-000000000001'::uuid
    AND id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );
CREATE POLICY wp4_2_purger_seed_organization ON symphony.organizations
  FOR INSERT TO symphony_phase1_purger
  WITH CHECK (
    id = 'a2000000-0000-4000-8000-000000000001'::uuid
    AND tenant_id = 'a1000000-0000-4000-8000-000000000001'::uuid
    AND tenant_id::text = NULLIF(current_setting('app.tenant_id', true), '')
  );

ALTER TABLE symphony.auth_sessions FORCE ROW LEVEL SECURITY;
CREATE FUNCTION symphony.revoke_unlink_test_tenant_sessions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, symphony
AS $function$
DECLARE affected_count integer;
BEGIN
  IF session_user <> 'symphony_phase1_purger'
     OR current_setting('app.tenant_id', true) <> 'a1000000-0000-4000-8000-000000000001' THEN
    RAISE EXCEPTION 'fixed synthetic tenant context required' USING ERRCODE='42501';
  END IF;
  UPDATE symphony.auth_sessions
     SET revoked_at = COALESCE(revoked_at, transaction_timestamp()),
         tenant_id = NULL,
         user_id = NULL,
         device_id = NULL,
         temporary_credential_id = NULL,
         forced_change_required = false
   WHERE tenant_id = 'a1000000-0000-4000-8000-000000000001'::uuid
     AND user_id IS NOT NULL;
  GET DIAGNOSTICS affected_count = ROW_COUNT;
  RETURN affected_count;
END
$function$;
REVOKE ALL ON FUNCTION symphony.revoke_unlink_test_tenant_sessions() FROM PUBLIC, symphony_app, symphony_outbox_writer;
GRANT EXECUTE ON FUNCTION symphony.revoke_unlink_test_tenant_sessions() TO symphony_phase1_purger;

-- Immutable domain evidence remains immutable to every application identity.
-- Only the dedicated test purger, in the one fixed synthetic tenant context,
-- may remove these rows as part of the atomic test reset.
CREATE OR REPLACE FUNCTION symphony.enforce_event_immutability()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' AND current_user='symphony_phase1_purger'
     AND current_setting('app.tenant_id', true)='a1000000-0000-4000-8000-000000000001'
     AND OLD.tenant_id='a1000000-0000-4000-8000-000000000001'::uuid THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'domain_events is append-only: % on row % is forbidden', TG_OP, OLD.id;
END;
$$;

CREATE OR REPLACE FUNCTION symphony.enforce_evidence_version_immutability()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' AND current_user='symphony_phase1_purger'
     AND current_setting('app.tenant_id', true)='a1000000-0000-4000-8000-000000000001'
     AND EXISTS (
       SELECT 1 FROM symphony.evidence_items i JOIN symphony.organizations o ON o.id=i.organization_id
       WHERE i.id=OLD.evidence_item_id AND o.tenant_id='a1000000-0000-4000-8000-000000000001'::uuid
     ) THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'evidence_versions is append-only: % on row % is forbidden', TG_OP, OLD.id;
END;
$$;

CREATE OR REPLACE FUNCTION symphony.enforce_verification_finding_attribution_immutability()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $$
BEGIN
  IF TG_OP='DELETE' AND current_user='symphony_phase1_purger'
     AND current_setting('app.tenant_id', true)='a1000000-0000-4000-8000-000000000001'
     AND EXISTS (
       SELECT 1 FROM symphony.verification_findings f
       JOIN symphony.verification_assignments a ON a.id=f.assignment_id AND a.evidence_version_id=f.evidence_version_id
       JOIN symphony.evidence_items i ON i.id=a.evidence_item_id
       JOIN symphony.organizations o ON o.id=i.organization_id
       WHERE f.id=OLD.finding_id AND o.tenant_id='a1000000-0000-4000-8000-000000000001'::uuid
     ) THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'verification_finding_attributions is append-only: % is forbidden', TG_OP;
END;
$$;

CREATE OR REPLACE FUNCTION symphony.enforce_acting_appointment_immutability()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' AND current_user='symphony_phase1_purger'
     AND current_setting('app.tenant_id', true)='a1000000-0000-4000-8000-000000000001'
     AND OLD.tenant_id='a1000000-0000-4000-8000-000000000001'::uuid THEN
    RETURN OLD;
  END IF;
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'acting appointment source records are append-only'; END IF;
  IF OLD.source_event_id IS NULL AND NEW.source_event_id IS NOT NULL
     AND (to_jsonb(NEW) - 'source_event_id') = (to_jsonb(OLD) - 'source_event_id') THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'acting appointment source records are immutable';
END;
$$;

CREATE OR REPLACE FUNCTION symphony.enforce_acting_appointment_ending_immutability()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' AND current_user='symphony_phase1_purger'
     AND current_setting('app.tenant_id', true)='a1000000-0000-4000-8000-000000000001'
     AND OLD.tenant_id='a1000000-0000-4000-8000-000000000001'::uuid THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'acting appointment ending records are append-only';
END;
$$;
