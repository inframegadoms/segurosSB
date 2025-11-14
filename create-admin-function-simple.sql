-- Versión simplificada sin delimitadores complejos
-- Copia y pega TODO este código en el SQL Editor de Supabase y ejecútalo

DO $$
DECLARE
  func_exists BOOLEAN;
BEGIN
  -- Verificar si la función ya existe
  SELECT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'is_admin_user'
  ) INTO func_exists;
  
  IF func_exists THEN
    DROP FUNCTION is_admin_user();
  END IF;
END $$;

CREATE FUNCTION is_admin_user()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

