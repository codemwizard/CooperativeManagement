BEGIN;

CREATE TABLE symphony.meeting_audio_records (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  meeting_ref TEXT NOT NULL CHECK (length(trim(meeting_ref)) BETWEEN 1 AND 500),
  original_object_key TEXT NOT NULL CHECK (length(trim(original_object_key)) BETWEEN 1 AND 1024),
  original_sha256 TEXT NOT NULL CHECK (original_sha256 ~ '^[a-f0-9]{64}$'),
  media_type TEXT NOT NULL CHECK (media_type IN ('audio/wav','audio/mpeg','audio/mp4','audio/ogg','audio/webm')),
  bytes BIGINT NOT NULL CHECK (bytes > 0),
  source_language TEXT NOT NULL CHECK (length(trim(source_language)) BETWEEN 2 AND 24),
  captured_offline BOOLEAN NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT meeting_audio_enterprise_fk FOREIGN KEY (enterprise_id,tenant_id)
    REFERENCES symphony.enterprise_profiles(id,tenant_id),
  CONSTRAINT meeting_audio_actor_fk FOREIGN KEY (recorded_by_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT meeting_audio_id_tenant_key UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.audio_processing_jobs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  meeting_audio_id UUID NOT NULL,
  job_version INTEGER NOT NULL CHECK (job_version > 0),
  status TEXT NOT NULL CHECK (status IN ('queued','processing','completed','failed','cancelled')),
  provider_key TEXT NOT NULL CHECK (length(trim(provider_key)) BETWEEN 1 AND 160),
  provider_model TEXT NOT NULL CHECK (length(trim(provider_model)) BETWEEN 1 AND 160),
  provider_version TEXT NOT NULL CHECK (length(trim(provider_version)) BETWEEN 1 AND 120),
  configuration_state TEXT NOT NULL CHECK (configuration_state IN ('synthetic_test_adapter','provider_unselected','provider_approved')),
  requested_by_user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failure_code TEXT,
  CONSTRAINT audio_job_audio_fk FOREIGN KEY (meeting_audio_id,tenant_id) REFERENCES symphony.meeting_audio_records(id,tenant_id),
  CONSTRAINT audio_job_actor_fk FOREIGN KEY (requested_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT audio_job_version_uq UNIQUE (tenant_id,meeting_audio_id,job_version),
  CONSTRAINT audio_job_id_tenant_key UNIQUE (id,tenant_id)
);
CREATE INDEX audio_processing_jobs_queue_idx ON symphony.audio_processing_jobs(status,created_at) WHERE status='queued';

CREATE TABLE symphony.transcript_versions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  meeting_audio_id UUID NOT NULL,
  job_id UUID NOT NULL,
  transcript_version INTEGER NOT NULL CHECK (transcript_version > 0),
  content_kind TEXT NOT NULL CHECK (content_kind IN ('transcript','translation')),
  language_code TEXT NOT NULL CHECK (length(trim(language_code)) BETWEEN 2 AND 24),
  content TEXT NOT NULL,
  content_sha256 TEXT NOT NULL CHECK (content_sha256 ~ '^[a-f0-9]{64}$'),
  producer_kind TEXT NOT NULL CHECK (producer_kind IN ('server_processor','human_correction')),
  produced_by_user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT transcript_audio_fk FOREIGN KEY (meeting_audio_id,tenant_id) REFERENCES symphony.meeting_audio_records(id,tenant_id),
  CONSTRAINT transcript_job_fk FOREIGN KEY (job_id,tenant_id) REFERENCES symphony.audio_processing_jobs(id,tenant_id),
  CONSTRAINT transcript_producer_fk FOREIGN KEY (produced_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT transcript_version_uq UNIQUE (tenant_id,meeting_audio_id,content_kind,language_code,transcript_version),
  CONSTRAINT transcript_id_tenant_key UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.transcript_review_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  transcript_version_id UUID NOT NULL,
  reviewer_user_id UUID NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved','changes_requested','rejected')),
  rationale TEXT NOT NULL CHECK (length(trim(rationale)) BETWEEN 1 AND 2000),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT transcript_review_version_fk FOREIGN KEY (transcript_version_id,tenant_id) REFERENCES symphony.transcript_versions(id,tenant_id),
  CONSTRAINT transcript_review_actor_fk FOREIGN KEY (reviewer_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.governance_candidate_decisions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  meeting_audio_id UUID NOT NULL,
  transcript_version_id UUID NOT NULL,
  decision_content JSONB NOT NULL CHECK (jsonb_typeof(decision_content) = 'object'),
  proposal_state TEXT NOT NULL CHECK (proposal_state IN ('candidate','adopted','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT governance_candidate_audio_fk FOREIGN KEY (meeting_audio_id,tenant_id) REFERENCES symphony.meeting_audio_records(id,tenant_id),
  CONSTRAINT governance_candidate_transcript_fk FOREIGN KEY (transcript_version_id,tenant_id) REFERENCES symphony.transcript_versions(id,tenant_id)
);

DO $audio_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['meeting_audio_records','audio_processing_jobs','transcript_versions','transcript_review_events','governance_candidate_decisions'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
    IF table_name='audio_processing_jobs' THEN
      GRANT UPDATE (status,started_at,completed_at,failure_code) ON symphony.audio_processing_jobs TO symphony_app;
    END IF;
  END LOOP;
END
$audio_rls$;

COMMIT;
