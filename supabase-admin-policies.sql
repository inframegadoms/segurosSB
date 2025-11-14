-- Políticas RLS para Super Admin
-- Ejecuta este script en el SQL Editor de Supabase DESPUÉS de ejecutar supabase-schema.sql
-- Estas políticas permiten que usuarios con role='admin' gestionen empresas y asegurados

-- ============================================
-- FUNCIÓN HELPER PARA EVITAR RECURSIÓN
-- ============================================
-- Esta función verifica si el usuario actual es admin sin causar recursión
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

-- ============================================
-- POLÍTICAS PARA EMPRESAS
-- ============================================

-- Permitir que admins vean todas las empresas
DROP POLICY IF EXISTS "Admins can view all empresas" ON empresas;
CREATE POLICY "Admins can view all empresas"
    ON empresas FOR SELECT
    USING (is_admin_user());

-- Permitir que admins creen empresas
DROP POLICY IF EXISTS "Admins can create empresas" ON empresas;
CREATE POLICY "Admins can create empresas"
    ON empresas FOR INSERT
    WITH CHECK (is_admin_user());

-- Permitir que admins actualicen empresas
DROP POLICY IF EXISTS "Admins can update empresas" ON empresas;
CREATE POLICY "Admins can update empresas"
    ON empresas FOR UPDATE
    USING (is_admin_user())
    WITH CHECK (is_admin_user());

-- Permitir que admins eliminen empresas
DROP POLICY IF EXISTS "Admins can delete empresas" ON empresas;
CREATE POLICY "Admins can delete empresas"
    ON empresas FOR DELETE
    USING (is_admin_user());

-- ============================================
-- POLÍTICAS PARA ASEGURADOS
-- ============================================

-- Permitir que admins vean todos los asegurados
-- Primero eliminamos la política anterior que causa recursión
DROP POLICY IF EXISTS "Users can view their own data" ON asegurados;
DROP POLICY IF EXISTS "Admins can view all asegurados" ON asegurados;

-- Nueva política que permite a admins ver todo y a usuarios ver sus propios datos
CREATE POLICY "Users and admins can view asegurados"
    ON asegurados FOR SELECT
    USING (
        is_admin_user() 
        OR 
        (auth.email() IS NOT NULL AND asegurados.email = auth.email())
    );

-- Permitir que admins creen asegurados
-- NOTA: Permitimos que usuarios autenticados creen asegurados porque is_admin_user()
-- busca en asegurados, pero al crear un nuevo asegurado, ese usuario aún no existe
DROP POLICY IF EXISTS "Admins can create asegurados" ON asegurados;
DROP POLICY IF EXISTS "Admins and authenticated users can create asegurados" ON asegurados;
CREATE POLICY "Admins and authenticated users can create asegurados"
    ON asegurados FOR INSERT
    WITH CHECK (
        -- Si el usuario es admin (existe en asegurados con role='admin'), permitir
        is_admin_user() 
        OR
        -- Si el usuario está autenticado, también permitir (para crear nuevos asegurados)
        -- Esto resuelve el problema de "chicken and egg": necesitas ser admin para crear,
        -- pero para ser admin necesitas existir en asegurados
        (auth.role() = 'authenticated' AND auth.email() IS NOT NULL)
    );

-- Permitir que admins actualicen asegurados
DROP POLICY IF EXISTS "Admins can update asegurados" ON asegurados;
CREATE POLICY "Admins can update asegurados"
    ON asegurados FOR UPDATE
    USING (is_admin_user())
    WITH CHECK (is_admin_user());

-- Permitir que admins eliminen asegurados
DROP POLICY IF EXISTS "Admins can delete asegurados" ON asegurados;
CREATE POLICY "Admins can delete asegurados"
    ON asegurados FOR DELETE
    USING (is_admin_user());

-- ============================================
-- NOTAS IMPORTANTES
-- ============================================
-- 1. Estas políticas requieren que el usuario tenga role='admin' en la tabla asegurados
-- 2. Para dar permisos de admin a un usuario, actualiza su registro en asegurados:
--    UPDATE asegurados SET role = 'admin' WHERE email = 'tu-email@ejemplo.com';
-- 3. Si el esquema usa columnas en minúsculas (companyid, num_poliza, etc.), 
--    asegúrate de que las columnas en la base de datos coincidan con lo que usa el código.
-- 4. Si tu esquema usa columnas con mayúsculas, necesitarás actualizar el código o crear
--    un script de migración para renombrar las columnas.

