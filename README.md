# Portal de Gastos Médicos - Vercel + Supabase

Portal de beneficios para gastos médicos colectivos, migrado a Vercel para hosting y Supabase para base de datos, autenticación y storage.

## 🚀 Características

- ✅ Autenticación con Supabase Auth
- ✅ Base de datos PostgreSQL en Supabase
- ✅ Storage para documentos en Supabase
- ✅ Despliegue en Vercel
- ✅ React + TypeScript + Vite
- ✅ Diseño responsive con Tailwind CSS

## 📋 Prerrequisitos

- Node.js 18+ instalado
- Cuenta en [Supabase](https://supabase.com)
- Cuenta en [Vercel](https://vercel.com)
- Git instalado

## 🛠️ Configuración Local

### 1. Clonar e instalar dependencias

```bash
cd "C:\Users\Latitude 5320 eq3\Documents\Hernan SB Vercel"
npm install
```

### 2. Configurar Supabase

1. Crea un nuevo proyecto en [Supabase](https://supabase.com/dashboard)
2. Ve a **Settings > API** y copia:
   - **Project URL** (VITE_SUPABASE_URL)
   - **anon public** key (VITE_SUPABASE_ANON_KEY)

3. Ejecuta el script SQL en el SQL Editor de Supabase (ver `supabase-schema.sql`)

4. Configura el Storage:
   - Ve a **Storage** en el dashboard de Supabase
   - Crea un bucket llamado `documents` con acceso público

### 3. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📦 Despliegue en Vercel

### Opción 1: Desde la CLI de Vercel

1. Instala Vercel CLI:
```bash
npm i -g vercel
```

2. Inicia sesión:
```bash
vercel login
```

3. Despliega:
```bash
vercel
```

### Opción 2: Desde el Dashboard de Vercel

1. Conecta tu repositorio Git a Vercel
2. En la configuración del proyecto, agrega las variables de entorno:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Vercel detectará automáticamente Vite y desplegará

### Configuración de Vercel

El archivo `vercel.json` ya está configurado para:
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Rewrites para SPA (Single Page Application)

## 🗄️ Estructura de Base de Datos

La base de datos requiere las siguientes tablas:

- `asegurados` - Información de asegurados y dependientes
- `empresas` - Información de empresas
- `policy_conditions` - Condiciones de póliza
- `documents` - Documentos de usuarios
- `support_contacts` - Contactos de soporte
- `drive_documents` - URLs de documentos en Drive/Storage

Ver `supabase-schema.sql` para el esquema completo.

## 📁 Estructura del Proyecto

```
├── src/
│   ├── components/      # Componentes reutilizables
│   ├── lib/            # Configuración de Supabase
│   ├── pages/          # Páginas de la aplicación
│   ├── services/       # Servicios (auth, database, storage)
│   ├── types.ts        # Tipos TypeScript
│   ├── App.tsx         # Componente principal
│   └── main.tsx        # Punto de entrada
├── index.html
├── package.json
├── vite.config.ts
├── vercel.json
└── README.md
```

## 🔐 Autenticación

La autenticación se maneja completamente con Supabase Auth:

- **IMPORTANTE**: Los usuarios deben estar registrados en **Supabase Auth** Y en la tabla `asegurados`
- Los usuarios deben tener un registro en la tabla `asegurados` con `Parentesco = 'TITULAR'`
- El email y password se validan contra Supabase Auth
- La sesión se mantiene en el navegador

### Crear usuarios en Supabase Auth

Puedes crear usuarios de dos formas:

1. **Desde el Dashboard de Supabase**: Ve a Authentication > Users > Add User
2. **Programáticamente**: Usa la función `supabase.auth.admin.createUser()` desde un script o función edge

**Nota**: Después de crear el usuario en Auth, asegúrate de que exista un registro correspondiente en la tabla `asegurados` con el mismo email y `Parentesco = 'TITULAR'`.

## 📝 Notas Importantes

1. **Migración de datos**: Necesitarás migrar los datos de Google Sheets a Supabase
2. **Storage**: Los documentos deben subirse a Supabase Storage en el bucket `documents`
3. **Políticas RLS**: Asegúrate de configurar Row Level Security en Supabase para proteger los datos
4. **Variables de entorno**: Nunca commitees el archivo `.env.local` con credenciales reales

## 🐛 Solución de Problemas

### Error: "Missing Supabase environment variables"
- Verifica que el archivo `.env.local` existe y tiene las variables correctas
- En Vercel, verifica que las variables de entorno estén configuradas

### Error de autenticación
- Verifica que el usuario existe en Supabase Auth
- Verifica que el usuario tiene un registro en la tabla `asegurados` con `Parentesco = 'TITULAR'`

### Error al cargar documentos
- Verifica que el bucket `documents` existe en Supabase Storage
- Verifica que las políticas de acceso están configuradas correctamente

## 📄 Licencia

© 2025 910 Seguros. Todos los derechos reservados.

