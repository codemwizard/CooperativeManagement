CREATE TABLE symphony.purge_audit (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_identity    TEXT        NOT NULL CHECK (length(actor_identity) BETWEEN 1 AND 120),
  recorded_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  target_database   TEXT        NOT NULL CHECK (target_database = 'symphony_phase1_test'),
  target_schema     TEXT        NOT NULL CHECK (target_schema = 'symphony'),
  operation_version TEXT        NOT NULL CHECK (length(operation_version) BETWEEN 1 AND 80),
  table_counts      JSONB       NOT NULL CHECK (jsonb_typeof(table_counts) = 'object'),
  CONSTRAINT purge_audit_no_pii_payload CHECK (
    NOT (table_counts ?| ARRAY['email', 'phone', 'name', 'payload', 'connection_string'])
  )
);

REVOKE ALL ON symphony.purge_audit FROM PUBLIC;
