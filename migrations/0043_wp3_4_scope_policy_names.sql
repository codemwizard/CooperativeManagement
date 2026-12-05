-- Align both WP3.4 restrictive tenant policies with the frozen manifest names.
ALTER POLICY transaction_evidence_tenant_scope ON symphony.cooperative_transaction_evidence
  RENAME TO cooperative_transaction_evidence_tenant_scope;
ALTER POLICY transaction_evidence_audit_tenant_scope ON symphony.transaction_evidence_lifecycle_audit
  RENAME TO transaction_evidence_lifecycle_audit_tenant_scope;
