-- REM-WP3.2: preserve legacy rows while making new encrypted identifiers versioned.
-- Legacy rows remain readable only by their existing consumer; blind-index
-- lookup ignores rows without explicit version metadata.
ALTER TABLE symphony.person_identifiers
  ADD COLUMN encryption_key_version text,
  ADD COLUMN blind_index_key_version text;

ALTER TABLE symphony.person_identifiers
  ADD CONSTRAINT person_identifiers_key_versions_check CHECK (
    (encryption_key_version IS NULL AND blind_index_key_version IS NULL)
    OR (length(encryption_key_version) BETWEEN 1 AND 64
      AND length(blind_index_key_version) BETWEEN 1 AND 64)
  );

CREATE INDEX person_identifiers_scoped_blind_index
  ON symphony.person_identifiers (blind_index_key_version, blind_index)
  WHERE blind_index_key_version IS NOT NULL;

COMMENT ON COLUMN symphony.person_identifiers.encryption_key_version IS
  'WP3.2 provider metadata for newly written ciphertext; NULL denotes legacy unversioned data.';
COMMENT ON COLUMN symphony.person_identifiers.blind_index_key_version IS
  'WP3.2 HMAC key version; NULL legacy rows are excluded from duplicate review.';
