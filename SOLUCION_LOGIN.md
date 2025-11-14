# 🔐 Solución para Problemas de Login

## Problema: Usuario creado pero no puede iniciar sesión

### Causa Principal

Supabase requiere **confirmación de email** por defecto. Cuando creas un usuario con `signUp()`, el usuario no puede iniciar sesión hasta que confirme su email.

## ✅ Solución Rápida (Recomendada para Desarrollo)

### Paso 1: Desactivar Confirmación de Email

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. Ve a **Authentication** → **Settings** (o **Providers** → **Email**)
3. Busca la opción **"Confirm email"** o **"Enable email confirmations"**
4. **DESACTÍVALA** (toggle off)
5. **Guarda los cambios**

### Paso 2: Confirmar Usuarios Ya Creados

Si ya creaste usuarios antes de desactivar la confirmación:

1. Ve a **Authentication** → **Users**
2. Busca el usuario que quieres confirmar
3. Haz clic en el usuario
4. Haz clic en **"Confirm email"** o **"Send confirmation email"**
5. O simplemente marca el checkbox **"Email confirmed"**

## 🔍 Verificar que Funciona

1. **Crea un nuevo usuario** desde el panel de Super Admin
2. **Intenta iniciar sesión** inmediatamente
3. Debería funcionar sin problemas

## 📝 Notas Importantes

- **Para desarrollo**: Es recomendable desactivar la confirmación de email
- **Para producción**: Puedes mantenerla activada pero necesitarás un sistema para enviar emails de confirmación
- **Usuarios existentes**: Los usuarios creados antes de desactivar la confirmación aún necesitan ser confirmados manualmente

## 🛠️ Solución Alternativa: Usar Service Role Key

Para producción, puedes crear un endpoint serverless que use `service_role_key` para crear usuarios sin confirmación:

```typescript
// En un endpoint serverless (Vercel Function, Supabase Edge Function, etc.)
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Service role key
);

// Crear usuario con email confirmado
await supabaseAdmin.auth.admin.createUser({
  email: 'usuario@ejemplo.com',
  password: 'password123',
  email_confirm: true, // Confirmar automáticamente
});
```

## 🐛 Debugging

Si aún tienes problemas:

1. **Verifica en Supabase Dashboard** → **Authentication** → **Users** que el usuario existe
2. **Verifica que el email esté confirmado** (debe tener un check verde)
3. **Verifica la contraseña** - intenta cambiarla desde el dashboard
4. **Revisa la consola del navegador** para ver errores específicos
5. **Verifica que el usuario tenga `role='admin'`** en la tabla `asegurados` si es admin

## 📞 Si Nada Funciona

1. Elimina el usuario de Supabase Auth
2. Elimina el registro de la tabla `asegurados`
3. Crea el usuario nuevamente desde el panel de Super Admin
4. Verifica que la confirmación de email esté desactivada

