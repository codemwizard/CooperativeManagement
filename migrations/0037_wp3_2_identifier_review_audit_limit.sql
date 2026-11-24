-- Reuse the HMAC-only shared security-attempt store for privacy review audit
-- and throttling; no person ID, identifier, digest, or plaintext is recorded.
ALTER TABLE symphony.auth_attempt_events
  DROP CONSTRAINT auth_attempt_events_dimension_check,
  ADD CONSTRAINT auth_attempt_events_dimension_check
    CHECK (dimension IN ('account', 'trusted_source', 'identifier_review')),
  DROP CONSTRAINT auth_attempt_events_state_check,
  ADD CONSTRAINT auth_attempt_events_state_check
    CHECK (state IN ('reserved', 'failed', 'reviewed', 'rate_limited'));

COMMENT ON TABLE symphony.auth_attempt_events IS
  'Shared HMAC-only authentication and identifier-review rate-limit/audit events. Identifier-review rows store only a tenant+actor HMAC, outcome state, and timestamp; no subject or identifier data.';
