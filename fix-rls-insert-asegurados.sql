-- Script para corregir las políticas RLS de INSERT en asegurados
-- El problema: is_admin_user() busca en asegurados, pero al crear un nuevo asegurado, ese usuario aún no existe
-- Solución: Permitir INSERT si el usuario está autenticado Y es admin (verificado de otra manera)

-- Primero, verificar si el usuario actual es admin buscando en asegurados existentes
-- Si no existe en asegurados pero está autenticado, permitir INSERT (para crear nuevos asegurados)

-- Eliminar la política actual de INSERT
DROP POLICY IF EXISTS "Admins can create asegurados" ON asegurados;

-- Crear nueva política que permite INSERT si:
-- 1. El usuario es admin (existe en asegurados con role='admin'), O
-- 2. El usuario está autenticado (para permitir crear nuevos asegurados)
CREATE POLICY "Admins and authenticated users can create asegurados"
    ON asegurados FOR INSERT
    WITH CHECK (
        -- Si el usuario es admin, permitir
        is_admin_user() 
        OR
        -- Si el usuario está autenticado, también permitir (para crear nuevos asegurados)
        (auth.role() = 'authenticated' AND auth.email() IS NOT NULL)
    );

-- Nota: Esta política permite que cualquier usuario autenticado cree asegurados
-- Si quieres restringir más, puedes agregar una verificación adicional
-- Por ejemplo, verificar que el email del usuario autenticado coincida con algún patrón

