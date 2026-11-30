# Guía de Despliegue — INCORP ESTUDIO

## 1. Variables de entorno en Vercel

Ve a **Vercel → tu proyecto → Settings → Environment Variables** y agrega todas estas (aplican a Production, Preview y Development):

| Variable | Valor | Notas |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://XXXXXX.supabase.co` | URL de tu proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Clave pública (anon) de Supabase |
| `GOOGLE_CLIENT_ID` | `123456789-abc.apps.googleusercontent.com` | OAuth 2.0 de Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-...` | Secreto del cliente OAuth |
| `NEXTAUTH_SECRET` | _(cadena aleatoria de 32+ caracteres)_ | Genera con `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://tudominio.com` | La URL final de producción (con https) |
| `ADMIN_EMAIL` | `tu-email@gmail.com` | Único email autorizado para /admin |

> **Importante:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` es la clave **pública** (anon/publishable). Nunca pongas la clave `service_role` en variables `NEXT_PUBLIC_`.

---

## 2. Configurar Supabase

### 2.1 Crear las tablas

1. Entra a [app.supabase.com](https://app.supabase.com) → tu proyecto → **SQL Editor**.
2. Copia y pega todo el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
3. Ejecuta el query. Deberías ver las tablas `solicitudes` y `trabajadores` en el panel **Table Editor**.

### 2.2 Verificar RLS

En **Authentication → Policies**, confirma que ambas tablas (`solicitudes`, `trabajadores`) tienen las 4 políticas (SELECT, INSERT, UPDATE, DELETE) con `using (true)` / `with check (true)`.

---

## 3. Configurar Google OAuth

### 3.1 En Google Cloud Console

1. Ve a [console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials).
2. Selecciona (o crea) el **OAuth 2.0 Client ID** de tipo "Web application".
3. En **Orígenes autorizados de JavaScript**, agrega:
   - `https://tudominio.com`
   - `https://tu-proyecto.vercel.app` (URL de Vercel, para preview)
4. En **URIs de redireccionamiento autorizados**, agrega:
   - `https://tudominio.com/api/auth/callback/google`
   - `https://tu-proyecto.vercel.app/api/auth/callback/google`
5. Guarda los cambios.

### 3.2 Pantalla de consentimiento OAuth

- En **OAuth consent screen**, verifica que el estado sea **En producción** (no en "Pruebas") si quieres que cualquier cuenta pueda intentar login (aunque solo `ADMIN_EMAIL` podrá acceder al dashboard).
- Si sigue en modo prueba, agrega tu `ADMIN_EMAIL` como usuario de prueba.

---

## 4. Configurar dominio de Squarespace → Vercel

### 4.1 En Vercel

1. Ve a **Settings → Domains** en tu proyecto.
2. Agrega tu dominio (`tudominio.com`).
3. Vercel te mostrará los registros DNS necesarios (generalmente un **CNAME** apuntando a `cname.vercel-dns.com`).

### 4.2 En Squarespace (gestión DNS)

1. Entra a **Squarespace → Domains → tu dominio → DNS Settings**.
2. Agrega los registros que Vercel te indicó:
   - **CNAME**: `www` → `cname.vercel-dns.com`
   - **A Record** (para dominio raíz): apuntar a las IPs de Vercel (`76.76.21.21`)
3. Espera la propagación DNS (puede tomar minutos a horas).

### 4.3 Verificación

- Una vez propagado, Vercel emitirá automáticamente un certificado SSL/TLS.
- Verifica que `https://tudominio.com` cargue la página principal.

---

## 5. Desplegar en Vercel

```bash
# Desde la raíz del proyecto (si usas Vercel CLI)
vercel --prod
```

O simplemente haz push a la rama principal conectada a Vercel — el deploy se hace automáticamente.

---

## 6. Checklist de prueba en producción

Una vez desplegado, prueba directamente en la URL web:

### 6.1 Crear una solicitud

1. Abre `https://tudominio.com/solicitar?id=mantencion-ventanas`.
2. Llena el formulario completo (nombre, teléfono, comuna, sector).
3. Envía → debe aparecer la pantalla de confirmación con un ID tipo `INC-XXXX`.
4. **Verificar:** Entra a Supabase → Table Editor → `solicitudes` y confirma que el registro aparece con todos los campos.

### 6.2 Login de administrador

1. Abre `https://tudominio.com/admin/dashboard`.
2. Inicia sesión con la cuenta de Google configurada en `ADMIN_EMAIL`.
3. **Si no deja entrar:** Revisa que `ADMIN_EMAIL` coincida exactamente con el email de la cuenta Google y que las URIs de redirección estén bien en Google Cloud.

### 6.3 Gestión de trabajadores

1. En el dashboard, pestaña "Trabajadores".
2. Registra un trabajador (nombre, teléfono, especialidad).
3. Verifica que aparece en la lista.
4. Cambia su estado a "OCUPADO" → confirma en Supabase.
5. Recarga la página → el trabajador debe seguir con estado "OCUPADO".

### 6.4 Gestión de solicitudes

1. En el dashboard, pestaña "Agenda y Tickets".
2. La solicitud creada en 6.1 debe aparecer como "NUEVA".
3. Asigna un trabajador → el estado debe cambiar a "ASIGNADA".
4. Define fecha y hora de visita.
5. Pasa a "EN PROCESO" → debe funcionar (ya tiene trabajador y horario).
6. Marca como "FINALIZADA".
7. Recarga la página → confirma que todos los cambios persisten.

### 6.5 Verificar manejo de errores

1. Si temporalmente desconectas Supabase (ej: cambias la URL a una inválida en Vercel), al recargar el dashboard debería aparecer un banner rojo con el mensaje de error real, no una pantalla vacía.

---

## Troubleshooting

| Síntoma | Causa probable | Solución |
|---|---|---|
| Dashboard muestra "Verificando sesión..." infinitamente | `NEXTAUTH_SECRET` o `NEXTAUTH_URL` no configurados | Agregar las variables en Vercel y redesplegar |
| Login redirige a error | URI de callback no coincide | Verificar que `https://tudominio.com/api/auth/callback/google` esté en Google Cloud |
| "Configura NEXT_PUBLIC_SUPABASE_URL..." en consola | Variables de Supabase no están en Vercel | Agregar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Solicitud se envía pero no aparece en Supabase | Tabla `solicitudes` no existe o RLS bloquea | Ejecutar `schema.sql` y verificar las políticas RLS |
| Error "relation does not exist" | No se ejecutó `schema.sql` | Ejecutar el script SQL en Supabase SQL Editor |
