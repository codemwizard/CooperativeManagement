BEGIN;

ALTER TABLE symphony.land_use_authorities
  ADD COLUMN IF NOT EXISTS permitted_use TEXT NOT NULL DEFAULT 'unspecified',
  ADD COLUMN IF NOT EXISTS conditions JSONB NOT NULL DEFAULT '[]'::jsonb;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='symphony.land_use_authorities'::regclass AND conname='land_use_authorities_permitted_use_ck') THEN
    ALTER TABLE symphony.land_use_authorities ADD CONSTRAINT land_use_authorities_permitted_use_ck
      CHECK(length(trim(permitted_use)) BETWEEN 1 AND 120);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='symphony.land_use_authorities'::regclass AND conname='land_use_authorities_conditions_ck') THEN
    ALTER TABLE symphony.land_use_authorities ADD CONSTRAINT land_use_authorities_conditions_ck
      CHECK(jsonb_typeof(conditions)='array');
  END IF;
END $$;

COMMIT;
