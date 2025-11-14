-- SOLUCIÓN ALTERNATIVA: Usar una función más simple sin SECURITY DEFINER
-- Si la versión anterior no funciona, prueba esta

-- Primero, elimina la función si existe
DROP FUNCTION IF EXISTS is_admin_user();

-- Crea la función con delimitador estándar
CREATE FUNCTION is_admin_user()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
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
  
  IF user_role IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN user_role = 'admin';
END;
$$;

