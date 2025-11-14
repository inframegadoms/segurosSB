# Scripts de Importación de Datos

## Importar Asegurados desde Excel/CSV

Este script permite importar datos de asegurados desde un archivo Excel o CSV a Supabase.

### Requisitos

1. Instalar dependencias adicionales:
```bash
npm install xlsx dotenv
```

2. Configurar variables de entorno:
   - Asegúrate de tener un archivo `.env.local` con:
     ```
     VITE_SUPABASE_URL=tu_url_de_supabase
     VITE_SUPABASE_ANON_KEY=tu_anon_key
     SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key  # Opcional pero recomendado
     ```
   
   **Nota**: Para crear usuarios en Supabase Auth, necesitas el `SUPABASE_SERVICE_ROLE_KEY`. 
   Puedes encontrarlo en: Supabase Dashboard > Settings > API > service_role key

### Formato del Archivo

El archivo Excel/CSV debe tener las siguientes columnas (los nombres pueden variar en mayúsculas/minúsculas):

- `email` - **Requerido**
- `password` - Requerido solo para TITULARES (se usará para crear en Auth)
- `rfc`
- `companyId` o `companyid`
- `Producto`
- `Num.Poliza` o `num_poliza`
- `Num.Renov` o `num_renov`
- `Certificado`
- `Nombre del Asegurado` o `nombre_del_asegurado`
- `Nombre`
- `ApellidoPaterno`
- `ApellidoMaterno`
- `Parentesco` - **Requerido** (TITULAR, CONYUGE, HIJO(A))
- `Sexo` (M o F)
- `FechaNacimiento` (formato DD/MM/YYYY o YYYY-MM-DD)
- `Edad`
- `FechaIngreso`
- `FechaAntiguedad`
- `PrimaAnual` (puede incluir formato de moneda: $21,652.58)
- `Ideaseg`
- `StsAseg`
- `Subgrupo`
- `Categoria`
- Y otros campos opcionales...

### Uso

1. Coloca tu archivo Excel o CSV en la carpeta `scripts/` o proporciona la ruta completa

2. Ejecuta el script:
```bash
# Para Excel
node scripts/import-data.js scripts/asegurados.xlsx

# Para CSV
node scripts/import-data.js scripts/asegurados.csv

# Con ruta completa
node scripts/import-data.js "C:\ruta\completa\archivo.xlsx"
```

### Qué hace el script

1. **Lee el archivo** Excel o CSV
2. **Crea usuarios en Supabase Auth** (solo para TITULARES con password)
3. **Inserta/actualiza** los registros en la tabla `asegurados`
4. **Maneja errores** y muestra un resumen al final

### Ejemplo de datos

El script puede procesar datos como:

```
email,password,companyId,Certificado,Nombre,ApellidoPaterno,ApellidoMaterno,Parentesco,Sexo,FechaNacimiento
hernan@910seguros.com.mx,1,1875374,100,HERNAN,HERNANDEZ,HINOJOSA,TITULAR,M,18/06/1975
```

### Notas

- Si un usuario ya existe (mismo email), se actualizará en lugar de insertar
- Los usuarios en Auth solo se crean para TITULARES
- Las fechas se convierten automáticamente de DD/MM/YYYY a formato ISO
- Los valores de moneda se limpian automáticamente ($21,652.58 → 21652.58)
- Los campos vacíos, "N/A" o "-" se convierten a NULL

