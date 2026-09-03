# 🐳 Manual Docker para GOSYT — Desarrollo Local con La Torre

¡Hola Stiven! Esta guía explica el flujo real de trabajo que tienes: tu **laptop** corre el código (Node.js y Vite), y tu **servidor La Torre** corre las bases de datos (PostgreSQL y MongoDB) dentro de Docker.

---

## 🎓 1. ¿Por Qué Esta Arquitectura?

```
┌─────────────────────────┐         ┌──────────────────────────────┐
│  Tu Laptop (Desarrollo) │         │  La Torre (192.168.40.150)   │
│                         │         │                              │
│  ▶ pnpm run dev         │◀──────▶│  🐳 Docker                   │
│    (Node.js / Vite)     │  Red   │    ├── postgres_db_dev:15432  │
│                         │  Local │    └── mongo_db_dev:27017     │
└─────────────────────────┘         └──────────────────────────────┘
```

**¿Por qué así?**
- El código en la laptop tiene **Hot Reload instantáneo** (cambias una línea → el servidor se reinicia en 1 seg).
- Las bases de datos en Docker en La Torre son **persistentes** (no se borran aunque apagues la laptop).
- Consumes **menos RAM** en la laptop porque no corres contenedores de Docker aquí.

---

## 🖥️ 2. Paso a Paso: Levantar SOLO las Bases de Datos en La Torre

### Paso 1: Conectarte a La Torre por SSH
```bash
# Desde tu laptop, en cualquier terminal:
ssh felix2@192.168.40.150
```
*(Si te pide la contraseña, ingrésala. Si configuraste llaves SSH, entrará directo.)*

### Paso 2: Ir al directorio del proyecto en La Torre
```bash
cd /ruta/del/proyecto/GOSYT
```
*(Si no tienes el proyecto ahí, clónalo primero: `git clone <URL> && cd GOSYT`)*

### Paso 3: Levantar SOLO las bases de datos (sin backend ni frontend)
```bash
# Este comando levanta solo los servicios postgres y mongo del docker-compose.dev.yml
docker compose -f docker-compose.dev.yml up -d postgres mongo
```

**Verificar que quedaron activos:**
```bash
docker ps
```
Deberías ver algo así:
```
CONTAINER ID   IMAGE         PORTS                     NAMES
abc123         mongo:7       0.0.0.0:27017->27017/tcp  mongo_db_dev
def456         postgres:16   0.0.0.0:15432->5432/tcp   postgres_db_dev
```

### Paso 4: Verificar que los puertos son accesibles desde la laptop
Desde tu **laptop**, ejecuta:
```bash
# Probar PostgreSQL (debe responder con la versión de PG)
nc -zv 192.168.40.150 15432

# Probar MongoDB
nc -zv 192.168.40.150 27017
```
Si dice `succeeded` en ambos, ¡la red está lista!

---

## 💻 3. Configurar el Backend Local para Conectar a La Torre

### El Problema Más Común ⚠️

Cuando corres `pnpm run dev` en la laptop, el backend busca las bases de datos en `localhost`.
Pero las bases de datos están en **La Torre** (`192.168.40.150`).

Debes decirle al backend dónde está cada base de datos.

### Paso 5: Editar el `.env` del backend
Abre `backend/.env` y ajusta estas variables:

```env
# ── PostgreSQL (apuntando a La Torre) ──────────────────
POSTGRES_HOST=192.168.40.150
POSTGRES_PORT=15432
POSTGRES_USER=gosyt_user
POSTGRES_PASSWORD=gosyt_pass
POSTGRES_DB=gosyt_db

# ── MongoDB (apuntando a La Torre) ─────────────────────
# Deja DATABASE_URL vacío para que use las variables individuales de Postgres
# Para Mongo, necesitas la variable MONGO_URI apuntando a La Torre:
MONGO_URI=mongodb://192.168.40.150:27017/gosyt_dev

# ── DEJA ESTAS EN BLANCO si usas variables individuales de Postgres ──
# DATABASE_URL=     ← comentar o dejar vacío
```

> ⚠️ **Regla de Oro:** Si `DATABASE_URL` tiene valor en el `.env`, Sequelize la usará y **ignorará** `POSTGRES_HOST`, `POSTGRES_PORT`, etc. Asegúrate de que `DATABASE_URL` esté vacía o comentada cuando uses variables individuales.

### Paso 6: Correr el backend en la laptop
```bash
# Desde la raíz del proyecto:
cd backend
pnpm run dev
```

---

## 🔍 4. Diagnóstico: Por qué No Conecta (Errores Comunes)

### ❌ Error: `connect ECONNREFUSED 127.0.0.1:5432`
**Causa:** El backend busca Postgres en `localhost` pero no hay Postgres local.
**Solución:** Verificar que `POSTGRES_HOST=192.168.40.150` esté en tu `.env`.

### ❌ Error: `connect ECONNREFUSED 127.0.0.1:27017`
**Causa:** El `dbClient.ts` está usando la conexión de MongoDB Atlas (nube) en lugar del Docker de La Torre, **o** tiene `DB_HOST=cluster0.pymn1.mongodb.net` (la dirección de Atlas).
**Solución:** Ver la sección 5 de esta guía para adaptar `dbClient.ts`.

### ❌ Error: `Connection refused` al puerto `15432` desde la laptop
**Causa:** Docker en La Torre no está levantado, o el firewall de La Torre bloquea el puerto.
**Solución:**
```bash
# En La Torre, verificar que el contenedor corre:
docker ps

# En La Torre, verificar que el puerto escucha:
sudo netstat -tlnp | grep 15432
```

### ❌ Error: `password authentication failed for user "gosyt_user"`
**Causa:** La clave en `.env` no coincide con la que tiene Docker.
**Solución:** El `docker-compose.dev.yml` define `POSTGRES_PASSWORD=gosyt_pass`. Asegúrate de tener lo mismo en tu `.env`.

---

## 🔧 5. Adaptar `dbClient.ts` para Modo Híbrido (Atlas vs. Docker Local)

El `dbClient.ts` actual **siempre conecta a MongoDB Atlas**. Para poder trabajar con el Docker de La Torre sin modificar código cada vez, usaremos una variable de entorno.

### Paso 7: Modificar `dbClient.ts`
```typescript
// backend/src/config/dbClient.ts
async conectarBaseDatos() {
    // Si MONGO_URI está en el .env, la usa DIRECTAMENTE (Docker de La Torre)
    // Si no está, construye la URL de Atlas (producción)
    const queryString = process.env.MONGO_URI
        ? process.env.MONGO_URI
        : `mongodb+srv://${userName}:${password}@${dbHost}/${dbName}?retryWrites=true&w=majority`;

    await mongoose.connect(queryString, { ... });
}
```

### `.env` para Desarrollo en La Torre:
```env
MONGO_URI=mongodb://192.168.40.150:27017/gosyt_dev
```

### `.env` para Producción (Atlas):
```env
# MONGO_URI=    ← Comentado (vacío), usa Atlas
USERDB=tu_usuario_atlas
PASSWORDDB=tu_clave_atlas
DB_NAME=gosyt_prod
DB_HOST=cluster0.pymn1.mongodb.net
```

---

## 📋 6. Referencia Rápida de Comandos (Cheat Sheet)

### En La Torre (SSH)
| Acción | Comando |
|--------|---------|
| Levantar solo BDs | `docker compose -f docker-compose.dev.yml up -d postgres mongo` |
| Ver contenedores activos | `docker ps` |
| Ver logs de PostgreSQL en vivo | `docker logs -f postgres_db_dev` |
| Ver logs de MongoDB en vivo | `docker logs -f mongo_db_dev` |
| Detener las BDs (sin borrar datos) | `docker compose -f docker-compose.dev.yml stop` |
| Borrar contenedores (mantiene datos) | `docker compose -f docker-compose.dev.yml down` |
| Borrar TODO incluido datos ⚠️ | `docker compose -f docker-compose.dev.yml down -v` |

### En la Laptop (Desarrollo local)
| Acción | Comando |
|--------|---------|
| Iniciar backend en modo dev | `cd backend && pnpm run dev` |
| Iniciar frontend en modo dev | `cd frontend && pnpm run dev` |
| Probar conexión a La Torre | `nc -zv 192.168.40.150 15432` |

---

## 💡 7. Reglas de Oro

✅ **SÍ DEBES:**
- Mantener el `docker-compose.dev.yml` en La Torre siempre levantado durante el día de trabajo. Es tu "servidor de base de datos personal".
- Usar `docker compose stop` (no `down`) al terminar el día para que los datos persistan.
- Tener el archivo `.env.example` siempre actualizado como plantilla de referencia en el Git.

❌ **NUNCA DEBES:**
- Commitear el archivo `.env` al repositorio Git. Contiene contraseñas. Asegúrate de que `.gitignore` lo excluya.
- Correr `docker compose down -v` en La Torre sin antes hacer un backup. El flag `-v` borra los volúmenes (tus datos de desarrollo acumulados).

---

## 🚀 8. Flujo de Producción (Cuando GOSYT Salga a Internet)

En producción, las bases de datos **no están en Docker local** sino en servicios cloud administrados. El código tampoco corre en tu laptop sino en un servidor remoto.

```
┌────────────────────────────────────────────────────────────┐
│  PRODUCCIÓN                                                │
│                                                            │
│  Railway / Render  → Backend Node.js                       │
│      ├── PostgreSQL → Railway PostgreSQL Plugin            │
│      └── MongoDB    → MongoDB Atlas (Nube)                 │
│                                                            │
│  Vercel / Netlify  → Frontend React                        │
└────────────────────────────────────────────────────────────┘
```

En Railway, **no subes el `.env`**. Vas al panel de tu proyecto → *Variables* y las ingresas una por una con sus valores reales.

| Variable | Dónde Obtenerla |
|----------|-----------------|
| `DATABASE_URL` | Railway la genera automáticamente al agregar el Plugin PostgreSQL |
| `MONGO_URI` / `USERDB` etc. | MongoDB Atlas → Connect → Drivers |
| `JWT_SECRET` | Generas tú: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `RESEND_API_KEY` | Desde tu cuenta en resend.com |
| `STRIPE_SECRET_KEY` | Stripe Dashboard → API Keys |
| `VITE_API_URL` (frontend) | La URL pública de tu backend en Railway |

---

## 📁 9. Cómo Manejar los Archivos `.env.example`

### ¿Qué son y para qué sirven?

```
GOSYT/
├── backend/
│   ├── .env          ← TUS CLAVES REALES (NUNCA al Git) 🔴
│   └── .env.example  ← PLANTILLA VACÍA  (Sí va al Git) ✅
└── frontend/
    ├── .env          ← TUS CLAVES REALES (NUNCA al Git) 🔴
    └── .env.example  ← PLANTILLA VACÍA  (Sí va al Git) ✅
```

**Sí, son solo de referencia.** Los `.env.example` le indican a cualquier persona (o a ti mismo en 6 meses) **qué variables necesita configurar** y en qué formato, pero sin exponer valores secretos reales.

### Flujo Correcto de Trabajo

**Cuando clones el proyecto en una máquina nueva:**
```bash
# 1. Copiar la plantilla como archivo real
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Abrir y rellenar con los valores REALES de tu entorno
nano backend/.env
```

**Cuando agregas una variable nueva al proyecto:**
```bash
# 1. Agregarla en tu .env REAL con el valor real
echo "NUEVA_VAR=mi_valor_secreto" >> backend/.env

# 2. Agregarla en .env.example SIN el valor real (como referencia vacía)
echo "NUEVA_VAR=" >> backend/.env.example

# 3. Commitear SOLO el .env.example, nunca el .env real
git add backend/.env.example
git commit -m "docs: agregar NUEVA_VAR al .env.example"
```

**Verificar que el `.env` real NO está en Git:**
```bash
git status
# Si aparece accidentalmente, quitarlo del seguimiento:
git rm --cached backend/.env
git rm --cached frontend/.env
git commit -m "chore: remover .env del tracking de git"
```

---

## 📋 10. Plantillas Completas de Variables por Entorno

### `backend/.env` → Desarrollo Local con La Torre

```env
# ─── Servidor ───
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# ─── JWT ───
JWT_SECRET=secreto_largo_para_desarrollo_local
JWT_REFRESH_SECRET=otro_secreto_largo_para_refresh
TOKEN_SECRET=otro_secreto_token

# ─── PostgreSQL (Docker en La Torre) ───
POSTGRES_HOST=192.168.40.150
POSTGRES_PORT=15432
POSTGRES_USER=gosyt_user
POSTGRES_PASSWORD=gosyt_pass
POSTGRES_DB=gosyt_db
# DATABASE_URL=   ← Dejar vacío/comentado en desarrollo

# ─── MongoDB (Docker en La Torre) ───
MONGO_URI=mongodb://192.168.40.150:27017/gosyt_dev
# USERDB y PASSWORDDB → Solo para producción con Atlas

# ─── Email (Resend) ───
RESEND_API_KEY=re_xxxxxxxx

# ─── Cloudinary ───
CLOUD_NAME=tu_cloud_name
API_KEY=tu_api_key
API_SECRET=tu_api_secret

# ─── Stripe ───
STRIPE_SECRET_KEY=sk_test_xxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx
```

### `backend/.env` → Producción (Railway)

```env
# ─── Servidor ───
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://gosyt.vercel.app

# ─── JWT (Generar con crypto.randomBytes(64).toString('hex')) ───
JWT_SECRET=64_bytes_hex_super_secreto
JWT_REFRESH_SECRET=64_bytes_hex_otro_secreto
TOKEN_SECRET=otro_secreto_token

# ─── PostgreSQL (Railway lo genera automáticamente) ───
DATABASE_URL=postgresql://user:pass@host:port/db
# POSTGRES_HOST etc. → NO necesarios si tienes DATABASE_URL

# ─── MongoDB Atlas (Producción) ───
# MONGO_URI=   ← Vacío/comentado para usar Atlas
USERDB=tu_usuario_atlas
PASSWORDDB=tu_clave_atlas
DB_NAME=gosyt_prod
DB_HOST=cluster0.xxxxx.mongodb.net

# ─── Email, Cloudinary, Stripe → mismos nombres, valores de PRODUCCIÓN ───
RESEND_API_KEY=re_xxxxxxxx_PROD
CLOUD_NAME=tu_cloud_name
API_KEY=tu_api_key
API_SECRET=tu_api_secret
STRIPE_SECRET_KEY=sk_live_xxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx
```

### `frontend/.env` → Desarrollo Local
```env
VITE_API_URL=http://localhost:4000
```

### `frontend/.env` → Producción (Vercel)
```env
VITE_API_URL=https://TU-BACKEND.up.railway.app
```

> 💡 **Regla de Oro:** El `.env.example` tiene las **mismas claves** que el `.env` real, pero con valores vacíos (`CLAVE=`) o descripciones ficticias (`CLAVE=tu_valor_aqui`). Nunca pongas valores reales en el `.env.example`.
