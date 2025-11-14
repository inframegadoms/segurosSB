-- VERSIÓN FINAL - Copia TODO este código y ejecútalo de una vez

DROP FUNCTION IF EXISTS public.is_admin_user() CASCADE;

CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_email text;
  v_role text;
BEGIN
  v_email := auth.email();
  
  IF v_email IS NULL THEN
    RETURN false;
  END IF;
  
  SELECT a.role INTO v_role
  FROM public.asegurados a
  WHERE a.email = v_email
  LIMIT 1;
  
  RETURN COALESCE(v_role = 'admin', false);
END;
$$;

