BEGIN;

-- WP-V5-04 trigger functions are called by PostgreSQL trigger execution;
-- ordinary application sessions must not invoke them directly.
REVOKE ALL ON FUNCTION symphony.enforce_evidence_derivation_immutability() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.enforce_evidence_derivation_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_event_actor() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_verifier() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_verifier_organization() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_discrepancy_event_organization() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.reject_project_assurance_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.reject_wp504_custody_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_object_registry_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_integrity_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_custody_tenant() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.reject_evidence_attestation_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_attestation_authority() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.reject_wp504_retention_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_retention_control() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_wp504_retention_tenant() FROM PUBLIC, symphony_app;

COMMIT;
