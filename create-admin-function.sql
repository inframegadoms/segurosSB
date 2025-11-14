-- Script para crear solo la función is_admin_user()
-- Ejecuta este script primero en el SQL Editor de Supabase
-- IMPORTANTE: Ejecuta TODO el bloque de código de una vez, no línea por línea

CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $BODY$
DECLARE
  user_email TEXT;
  user_role TEXT;
BEGIN
  user_email := auth.email();
  IF user_email IS NULL THEN
    RETURN FALSE;
  END IF;
  
  SELECT role INTO user_role
  FROM asegurados
  WHERE email = user_email
  LIMIT 1;
  
  RETURN COALESCE(user_role = 'admin', FALSE);
END;
$BODY$;

