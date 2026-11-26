-- Align the WP3.4 admission policy identifier with the frozen tenant-policy manifest.
ALTER POLICY transaction_evidence_tenant_admission ON symphony.cooperative_transaction_evidence
  RENAME TO cooperative_transaction_evidence_tenant_admission;
