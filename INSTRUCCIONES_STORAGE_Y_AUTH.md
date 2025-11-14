# 🔧 Instrucciones para Configurar Storage y Autenticación

## 📦 Problema 1: Error de RLS en Storage

**Error**: `new row violates row-level security policy`

**Solución**: Ejecuta el script `supabase-storage-policies.sql` en el SQL Editor de Supabase.

Este script crea políticas RLS que permiten a los usuarios admin subir, actualizar y eliminar archivos en el bucket `documents`.

## 🔐 Problema 2: Usuario creado pero no puede iniciar sesión

**Error**: "Correo o contraseña incorrectos" después de crear un usuario

**Causa**: Por defecto, Supabase requiere confirmación de email antes de permitir el login.

### Solución Rápida (Recomendada):

1. Ve a **Supabase Dashboard** → Tu Proyecto → **Authentication** → **Settings**
2. Busca la sección **Email Auth**
3. **Desactiva** la opción **"Confirm email"** o **"Enable email confirmations"**
4. Guarda los cambios

Ahora los usuarios creados podrán iniciar sesión inmediatamente sin confirmar su email.

### Solución Alternativa (Si quieres mantener confirmación de email):

Si prefieres mantener la confirmación de email activada:

1. Los usuarios recibirán un email de confirmación
2. Deben hacer clic en el enlace del email para confirmar su cuenta
3. Después de confirmar, podrán iniciar sesión

**Nota**: Para desarrollo local, puedes usar el enlace de confirmación que aparece en los logs de Supabase o desactivar la confirmación temporalmente.

## ✅ Verificación

Después de aplicar estos cambios:

1. **Storage**: Intenta crear un asegurado con documentos - debería funcionar sin errores de RLS
2. **Login**: Crea un nuevo usuario y verifica que puede iniciar sesión inmediatamente

## 📝 Notas Adicionales

- Si ya creaste usuarios antes de desactivar la confirmación, esos usuarios aún necesitarán confirmar su email
- Puedes confirmar usuarios manualmente desde **Authentication** → **Users** → Seleccionar usuario → **Confirm email**
- Para producción, considera usar un endpoint serverless con service role key para crear usuarios sin confirmación

