# 📄 Guía para Subir Documentos a Supabase Storage

## ⚠️ Problema Actual

La aplicación está buscando documentos en Supabase Storage pero no los encuentra porque aún no se han subido. 

Según el mensaje de error, se están buscando estos archivos:
- **Certificado**: `1875374/100/certificado_ENRIQUE_GALLEGOS_TREVIÑO.pdf`
- **Condiciones**: `1875374/condiciones_generales.pdf`
- **Endoso**: `1875374/endoso.pdf`

## 🚀 Solución Rápida

### Opción 1: Subir desde el Dashboard de Supabase (Más Fácil)

1. **Ve a Supabase Dashboard** → Tu Proyecto → **Storage**

2. **Crea el bucket si no existe:**
   - Haz clic en **New bucket**
   - Nombre: `documents`
   - Marca **Public bucket** ✅
   - Clic en **Create bucket**

3. **Crea la estructura de carpetas:**
   - Dentro del bucket `documents`, crea la carpeta `1875374`
   - Dentro de `1875374`, crea la carpeta `100`
   - También deja `1875374` en la raíz (para condiciones y endoso)

4. **Sube los archivos:**
   - **Certificado**: Sube a `1875374/100/certificado_ENRIQUE_GALLEGOS_TREVIÑO.pdf`
   - **Condiciones**: Sube a `1875374/condiciones_generales.pdf`
   - **Endoso**: Sube a `1875374/endoso.pdf`

### Opción 2: Usar el Script de Subida

```bash
# 1. Asegúrate de tener el SUPABASE_SERVICE_ROLE_KEY en .env.local

# 2. Subir certificado
node scripts/upload-documents.js "ruta/certificado.pdf" 1875374 100 certificado "ENRIQUE_GALLEGOS_TREVINO"

# 3. Subir condiciones
node scripts/upload-documents.js "ruta/condiciones.pdf" 1875374 100 condiciones

# 4. Subir endoso
node scripts/upload-documents.js "ruta/endoso.pdf" 1875374 100 endoso
```

**Nota**: El nombre debe estar sin acentos para evitar problemas. `TREVIÑO` → `TREVINO`

## 📋 Estructura Completa Esperada

```
documents/ (bucket)
  └── 1875374/ (companyId)
      ├── 100/ (certificado)
      │   └── certificado_ENRIQUE_GALLEGOS_TREVINO.pdf
      ├── condiciones_generales.pdf
      └── endoso.pdf
```

## ⚙️ Configurar Políticas de Acceso

Ve a **Storage > Policies** y ejecuta este SQL:

```sql
-- Permitir lectura pública
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'documents');
```

## 🔍 Verificar que Funciona

1. Después de subir los archivos, recarga la página de documentos
2. Los archivos deberían aparecer como descargables
3. Si no aparecen, verifica:
   - Que el bucket sea público
   - Que las rutas coincidan exactamente
   - Que los nombres no tengan acentos (o usa el formato normalizado)

## 💡 Tips

- **Nombres sin acentos**: Es mejor usar `TREVINO` en lugar de `TREVIÑO` para evitar problemas
- **Mayúsculas**: Los nombres deben estar en MAYÚSCULAS
- **Guiones bajos**: Usa `_` en lugar de espacios: `ENRIQUE_GALLEGOS_TREVINO`

## 🆘 Si Aún No Funciona

1. Abre la consola del navegador (F12)
2. Revisa los errores en la pestaña Console
3. Verifica en Supabase Dashboard que los archivos estén en las rutas correctas
4. Asegúrate de que el bucket `documents` sea público

