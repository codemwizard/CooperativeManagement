BEGIN;

ALTER TABLE symphony.activity_locations
  ADD COLUMN id UUID NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN quantity NUMERIC(18,3),
  ADD COLUMN unit TEXT,
  ADD COLUMN evidence_ref TEXT,
  ADD CONSTRAINT activity_locations_quantity_ck CHECK (quantity IS NULL OR quantity > 0),
  ADD CONSTRAINT activity_locations_attribution_complete_ck CHECK
    ((quantity IS NULL AND unit IS NULL AND evidence_ref IS NULL)
      OR (quantity IS NOT NULL AND unit IS NOT NULL AND evidence_ref IS NOT NULL
        AND length(trim(unit)) > 0 AND length(trim(evidence_ref)) > 0)),
  ADD CONSTRAINT activity_locations_id_uq UNIQUE (tenant_id,activity_id,id);

CREATE TABLE symphony.activity_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  activity_id UUID NOT NULL,
  person_id UUID NOT NULL,
  assignment_id UUID NOT NULL,
  assignment_version INTEGER NOT NULL CHECK (assignment_version > 0),
  scope_version INTEGER NOT NULL CHECK (scope_version > 0),
  role TEXT NOT NULL CHECK (length(trim(role)) > 0),
  contribution_type TEXT NOT NULL CHECK (length(trim(contribution_type)) > 0),
  evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
  PRIMARY KEY (tenant_id,activity_id,id),
  UNIQUE (tenant_id,activity_id,person_id,contribution_type),
  FOREIGN KEY (activity_id,tenant_id) REFERENCES symphony.activities(id,tenant_id),
  FOREIGN KEY (person_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY (tenant_id,assignment_id,assignment_version)
    REFERENCES symphony.project_assignment_versions(tenant_id,assignment_id,assignment_version)
);

CREATE TABLE symphony.member_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  activity_id UUID NOT NULL,
  activity_location_id UUID NOT NULL,
  activity_participant_id UUID NOT NULL,
  measure_code TEXT NOT NULL CHECK (length(trim(measure_code)) > 0),
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) > 0),
  evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
  FOREIGN KEY (tenant_id,activity_id,activity_location_id)
    REFERENCES symphony.activity_locations(tenant_id,activity_id,id),
  FOREIGN KEY (tenant_id,activity_id,activity_participant_id)
    REFERENCES symphony.activity_participants(tenant_id,activity_id,id)
);

ALTER TABLE symphony.activity_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.activity_participants FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_contributions FORCE ROW LEVEL SECURITY;
CREATE POLICY activity_participants_tenant_admission ON symphony.activity_participants FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY activity_participants_tenant_scope ON symphony.activity_participants AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY member_contributions_tenant_admission ON symphony.member_contributions FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY member_contributions_tenant_scope ON symphony.member_contributions AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.activity_participants,symphony.member_contributions TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.activity_participants,symphony.member_contributions FROM symphony_app,PUBLIC;

COMMIT;
