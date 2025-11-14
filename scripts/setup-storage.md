# Configuración de Supabase Storage

## 1. Crear el Bucket

1. Ve a tu proyecto en Supabase Dashboard
2. Navega a **Storage**
3. Haz clic en **New bucket**
4. Nombre: `documents`
5. Marca **Public bucket** (para que los archivos sean accesibles públicamente)
6. Haz clic en **Create bucket**

## 2. Configurar Políticas de Acceso

Ve a **Storage > Policies** y asegúrate de tener estas políticas:

### Política de Lectura Pública

```sql
-- Permitir lectura pública de todos los archivos en el bucket documents
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'documents');
```

### Política de Escritura (solo para administradores)

```sql
-- Permitir escritura solo a usuarios autenticados (ajusta según necesites)
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

## 3. Estructura de Carpetas

Los archivos deben organizarse así en el bucket `documents`:

```
documents/
  └── [companyId]/
      ├── [certificado]/
      │   └── certificado_[NOMBRE_FORMATEADO].pdf
      ├── condiciones_generales.pdf
      └── endoso.pdf
```

### Ejemplo para companyId = 1875374, certificado = 100:

```
documents/
  └── 1875374/
      ├── 100/
      │   └── certificado_ENRIQUE_GALLEGOS_TREVIÑO.pdf
      ├── condiciones_generales.pdf
      └── endoso.pdf
```

## 4. Subir Archivos

### Opción A: Desde el Dashboard de Supabase

1. Ve a **Storage > documents**
2. Haz clic en **Upload file** o crea las carpetas manualmente
3. Sube los archivos en la estructura correcta

### Opción B: Usando el Script

```bash
# Subir un certificado
node scripts/upload-documents.js "ruta/certificado.pdf" 1875374 100 certificado "ENRIQUE_GALLEGOS_TREVIÑO"

# Subir condiciones generales
node scripts/upload-documents.js "ruta/condiciones.pdf" 1875374 100 condiciones

# Subir endoso
node scripts/upload-documents.js "ruta/endoso.pdf" 1875374 100 endoso

# Subir todos los PDFs de un directorio (detecta automáticamente el tipo)
node scripts/upload-documents.js --dir "C:\ruta\documentos" 1875374 100 "ENRIQUE_GALLEGOS_TREVIÑO"
```

## 5. Formato del Nombre

El nombre debe estar en formato:
- **Mayúsculas**
- **Sin espacios** (usar guiones bajos)
- **Sin acentos** (opcional, pero recomendado)

Ejemplos:
- `ENRIQUE_GALLEGOS_TREVIÑO` → `ENRIQUE_GALLEGOS_TREVINO` (recomendado)
- `HERNAN_HERNANDEZ_HINOJOSA`
- `MARIA_GONZALEZ_LOPEZ`

## 6. Verificar

Después de subir los archivos, verifica que:
1. Los archivos estén en las rutas correctas
2. Los archivos sean públicos (puedes abrir la URL directamente)
3. La aplicación pueda encontrarlos

