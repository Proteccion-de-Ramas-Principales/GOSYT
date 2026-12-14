# 02 — Instalación Local y Entornos de Desarrollo

Esta guía unifica la configuración de GOSYT para trabajar en tu máquina local, usando bases de datos locales en Docker o un servidor local de base de datos en red (como "La Torre").

---

## 1. Prerrequisitos

- **Node.js 24** (misma versión que CI y Docker).
- **pnpm** (gestor de paquetes obligatorio; el repo usa `pnpm-workspace.yaml`).
- **Docker y Docker Compose** (para levantar PostgreSQL 16 y MongoDB 4.4 sin instalarlos a mano).
- **Git**.

---

## 2. Clonar e instalar dependencias

```bash
git clone https://github.com/Proteccion-de-Ramas-Principales/GOSYT.git
cd GOSYT
pnpm install
```

> [!TIP]
> Gracias a `pnpm-workspace.yaml`, instalar desde la raíz o por paquete (`cd backend && pnpm install`, `cd frontend && pnpm install`) mantiene sincronizado el `pnpm-lock.yaml`.

---

## 3. Configurar variables de entorno

Copia las plantillas de ejemplo (nunca subas `.env` a Git):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> [!WARNING]
> **Revisa `backend/.env` después de copiar:** la plantilla `backend/.env.example` contiene actualmente líneas de referencia de ejemplo y un marcador antiguo (`=======`). Asegúrate de dejar un único bloque limpio en tu `backend/.env` con tus credenciales locales reales.

### Variables clave en `backend/.env`

| Grupo | Variables | Notas importantes |
|---|---|---|
| Servidor | `PORT=4000`, `NODE_ENV=development`, `FRONTEND_URL=http://localhost:5173` | `FRONTEND_URL` se agrega a CORS |
| JWT | `JWT_SECRET`, `JWT_REFRESH_SECRET`, `TOKEN_SECRET` | Generar secretos largos en producción (`crypto.randomBytes(64).toString('hex')`) |
| PostgreSQL | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` (o `DATABASE_URL`) | **Regla:** si `DATABASE_URL` tiene valor, `dbPostgres.ts` ignora las variables individuales `POSTGRES_*` |
| MongoDB | `MONGO_URI` (o `USERDB`, `PASSWORDDB`, `DB_NAME`, `DB_HOST`) | Si `MONGO_URI` está definido, `dbClient.ts` lo usa directamente |
| Servicios | `RESEND_API_KEY`, `CLOUD_NAME`, `API_KEY`, `API_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Necesarios solo si pruebas envío de correos, subida de imágenes o checkout Stripe |

### Variables clave en `frontend/.env`

```env
VITE_API_URL=http://localhost:4000

# Feature flags (pon 'true' para activar los módulos ya construidos o en pruebas)
VITE_FEATURE_CHAT=true
VITE_FEATURE_PHOTOS=false
VITE_FEATURE_MATERIALS=false
VITE_FEATURE_EXPENSES=false
VITE_FEATURE_ATTENDANCE=false
```

> [!NOTE]
> El proxy de Vite (`frontend/vite.config.ts`) y la variable `VITE_API_URL` permiten enrutar las peticiones hacia el backend en `http://localhost:4000`.

---

## 4. Tres formas de levantar el proyecto

### Opción A — Solo bases de datos en Docker + Node/Vite en tu máquina (recomendada para programar)

Tiene *Hot Reload* rápido en laptop y consume menos RAM si solo corres Postgres y Mongo en Docker:

```bash
# 1. Levantar solo PostgreSQL y MongoDB en desarrollo
docker compose -f docker-compose.dev.yml up -d postgres mongo

# 2. En backend/.env apunta a localhost (o a la IP del servidor si corren en La Torre)
# POSTGRES_HOST=localhost  | POSTGRES_PORT=15432
# MONGO_URI=mongodb://localhost:27017/gosyt_dev

# 3. Terminal 1: Backend
cd backend && pnpm run dev

# 4. Terminal 2: Frontend
cd frontend && pnpm run dev
```

*Nota si usas el servidor remoto en red local ("La Torre", `192.168.40.150`):* corre el paso 1 en ese servidor vía SSH y en tu laptop pon `POSTGRES_HOST=192.168.40.150`, `POSTGRES_PORT=15432` y `MONGO_URI=mongodb://192.168.40.150:27017/gosyt_dev`.

### Opción B — Todo dentro de Docker Compose (desarrollo)

```bash
docker compose -f docker-compose.dev.yml up -d
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- PostgreSQL expuesto en puerto `15432`, MongoDB en `27017`.

### Opción C — Todo en Docker modo producción local

```bash
docker compose up -d --build
```

- Frontend servido con Nginx en `http://localhost:80`
- Backend en `http://localhost:4000`

*(Si en Windows + WSL Docker da error `Input/output error` con `node_modules`, consulta [`.agents/skills/docker-troubleshooting/SKILL.md`](../../.agents/skills/docker-troubleshooting/SKILL.md) o borra y recrea el volumen de `node_modules` del contenedor.)*

---

## 5. Verificar que todo arrancó bien

Al iniciar el backend:
1. Sequelize sincroniza las tablas automáticamente (`sequelize.sync({ alter: true })`).
2. `plans.seed.ts` siembra los planes (`demo`, `basic`, `intermediate`, `advanced`).
3. `demo.seed.ts` siembra la empresa **"GOSYT Demo Company"** con estas cuentas listas para iniciar sesión (contraseña **`Password123`**):

| Correo | Rol |
|---|---|
| `superadmin@gosyt.com` | `superadmin` |
| `owner@gosyt.com` | `owner` |
| `jefe@gosyt.com` | `jefe` |
| `tecnico@gosyt.com` | `tecnico` |

Abre `http://localhost:5173/login` e inicia sesión con cualquiera de ellas.

---

## 6. Comandos diarios de validación

Ejecútalos antes de abrir cualquier Pull Request:

```bash
# Frontend (ESLint + TypeScript/Vite build + Vitest)
cd frontend && pnpm lint && pnpm build && pnpm test -- --run

# Backend (compilación TypeScript + Jest)
cd backend && pnpm build && pnpm test
```
