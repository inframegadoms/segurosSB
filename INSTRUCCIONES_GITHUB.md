# 📤 Instrucciones para Subir a GitHub

## ✅ Configuración Actual

- **Usuario Git**: `inframegadoms`
- **Email Git**: `inframega@megadoms.com`
- **Repositorio**: `https://github.com/inframegadoms/segurosSB.git`
- **Rama**: `main`

## Problema de Autenticación

GitHub ya no acepta contraseñas para autenticación. Necesitas usar un **Token de Acceso Personal (PAT)**.

## Solución: Crear un Token de Acceso Personal

### Paso 1: Crear el Token en GitHub

1. Ve a **GitHub.com** e inicia sesión con tu cuenta `inframegadoms`
2. Haz clic en tu **avatar** (esquina superior derecha) → **Settings**
3. En el menú lateral, ve a **Developer settings** (al final)
4. Haz clic en **Personal access tokens** → **Tokens (classic)**
5. Haz clic en **Generate new token** → **Generate new token (classic)**
6. Configura el token:
   - **Note**: "Seguros SB - Vercel Deployment"
   - **Expiration**: Elige una fecha (o "No expiration" para desarrollo)
   - **Select scopes**: Marca al menos:
     - ✅ `repo` (acceso completo a repositorios)
   - Haz clic en **Generate token**
7. **IMPORTANTE**: Copia el token inmediatamente (solo se muestra una vez)
   - Se verá algo como: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Paso 2: Usar el Token para Push

Tienes dos opciones:

#### Opción A: Usar el token en la URL (Temporal)

```bash
git remote set-url origin https://inframegadoms:TU_TOKEN_AQUI@github.com/inframegadoms/segurosSB.git
git push -u origin main
```

Reemplaza `TU_TOKEN_AQUI` con el token que copiaste.

#### Opción B: Usar el token cuando Git lo pida (Recomendado)

1. Ejecuta: `git push -u origin main`
2. Cuando pida **Username**: escribe `inframegadoms`
3. Cuando pida **Password**: pega el **token** (no tu contraseña de GitHub)

### Paso 3: Guardar Credenciales (Opcional)

Para no tener que ingresar el token cada vez:

```bash
# Windows - Guardar en el Administrador de Credenciales
git config --global credential.helper wincred
```

Luego, la primera vez que hagas push, ingresa:
- Username: `inframegadoms`
- Password: `TU_TOKEN_AQUI`

## Alternativa: Usar SSH (Más Seguro)

Si prefieres usar SSH:

1. Genera una clave SSH (si no tienes una):
   ```bash
   ssh-keygen -t ed25519 -C "inframega@megadoms.com"
   ```

2. Agrega la clave pública a GitHub:
   - Ve a GitHub → Settings → SSH and GPG keys
   - Haz clic en "New SSH key"
   - Copia el contenido de `~/.ssh/id_ed25519.pub`
   - Pega y guarda

3. Cambia el remote a SSH:
   ```bash
   git remote set-url origin git@github.com:inframegadoms/segurosSB.git
   git push -u origin main
   ```

## Verificar que Funcionó

Después del push, verifica en:
- https://github.com/inframegadoms/segurosSB

Deberías ver todos los archivos del proyecto.

## Comandos Rápidos

```bash
# Verificar estado
git status

# Ver commits
git log --oneline

# Ver remotes
git remote -v

# Hacer push
git push -u origin main
```

