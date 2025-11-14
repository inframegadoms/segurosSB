-- Políticas RLS para Storage (bucket 'documents')
-- Ejecuta este script en el SQL Editor de Supabase

-- ============================================
-- POLÍTICAS PARA STORAGE
-- ============================================

-- Permitir que admins suban archivos
DROP POLICY IF EXISTS "Admins can upload documents" ON storage.objects;
CREATE POLICY "Admins can upload documents"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'documents' AND
        is_admin_user()
    );

-- Permitir que admins actualicen archivos
DROP POLICY IF EXISTS "Admins can update documents" ON storage.objects;
CREATE POLICY "Admins can update documents"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'documents' AND
        is_admin_user()
    )
    WITH CHECK (
        bucket_id = 'documents' AND
        is_admin_user()
    );

-- Permitir que admins eliminen archivos
DROP POLICY IF EXISTS "Admins can delete documents" ON storage.objects;
CREATE POLICY "Admins can delete documents"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'documents' AND
        is_admin_user()
    );

-- Permitir lectura pública de documentos (para que los usuarios puedan verlos)
DROP POLICY IF EXISTS "Public can view documents" ON storage.objects;
CREATE POLICY "Public can view documents"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'documents');

