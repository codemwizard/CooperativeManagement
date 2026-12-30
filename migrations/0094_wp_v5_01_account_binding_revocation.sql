-- WP-V5-01 R001: authenticated account holders may only unlink their own verified person link.
CREATE FUNCTION symphony.revoke_own_user_person_link(p_link_id UUID) RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER SET search_path=symphony,pg_temp AS $$
DECLARE revoked BOOLEAN;
BEGIN
  UPDATE symphony.user_person_links
     SET unlinked_at=clock_timestamp()
   WHERE id=p_link_id
     AND tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')
     AND user_id::text=NULLIF(current_setting('app.actor_user_id',true),'')
     AND unlinked_at IS NULL;
  revoked := FOUND;
  RETURN revoked;
END;
$$;
REVOKE ALL ON FUNCTION symphony.revoke_own_user_person_link(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.revoke_own_user_person_link(UUID) TO symphony_app;
