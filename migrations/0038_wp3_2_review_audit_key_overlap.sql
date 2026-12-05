-- One identifier-review attempt records a tenant+actor HMAC for each supported
-- pepper version during the bounded rotation overlap. Include the HMAC in the
-- event key while still counting distinct attempt_id values as one request.
ALTER TABLE symphony.auth_attempt_events
  DROP CONSTRAINT auth_attempt_events_pkey,
  DROP CONSTRAINT auth_attempt_events_dimension_identity_hmac_attempt_id_key,
  ADD CONSTRAINT auth_attempt_events_pkey
    PRIMARY KEY (attempt_id, dimension, identity_hmac);
