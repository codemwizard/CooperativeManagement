-- WP-V5-01 R001: trigger invocation does not require application EXECUTE privileges.
REVOKE ALL ON FUNCTION symphony.assert_person_enterprise_authority_evidence_tenant() FROM PUBLIC, symphony_app;
