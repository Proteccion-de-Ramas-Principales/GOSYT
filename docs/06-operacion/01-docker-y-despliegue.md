# 01 — Docker y Despliegue (Desarrollo vs Producción)

## 1. Dos archivos Compose en el repositorio

| Archivo | Uso | Servicios y puertos |
|---|---|---|
| `docker-compose.dev.yml` | Desarrollo local o bases de datos en servidor local ("La Torre") | `postgres` (`postgres:16`, puerto `15432:5432`), `mongo` (`mongo:7` / dev), `backend` (`4000`), `frontend` (`5173`) |
| `docker-compose.yml` | Producción / servidor de despliegue (`gosyt-prod`) | `mongo` (`mongo:4.4.29`, interno), `postgres` (`postgres:16`, interno), `backend` (`4000:4000`), `frontend` (Nginx en `80:80`) |

---

## 2. Comandos frecuentes de Docker

### Levantar solo bases de datos para desarrollar con Hot Reload en tu máquina
```bash
docker compose -f docker-compose.dev.yml up -d postgres mongo
```

### Ver estado y logs
```bash
docker ps
docker logs -f backend_app
docker logs -f postgres_db
```

### Detener sin perder datos vs borrar volúmenes ⚠️
```bash
# Detener contenedores manteniendo volúmenes de BD
docker compose -f docker-compose.dev.yml stop

# ⚠️ CUIDADO: '-v' borra los volúmenes (pierdes tus datos locales de Postgres y Mongo)
docker compose -f docker-compose.dev.yml down -v
```

---

## 3. Cómo se inyectan los Feature Flags en producción

En `docker-compose.yml`, el frontend se compila dentro de `frontend/Dockerfile` (Vite genera archivos estáticos servidos por Nginx).
Por eso, las variables `VITE_*` se pasan como **`build args`** en tiempo de construcción de la imagen, **no** en tiempo de ejecución:

```yaml
args:
  - VITE_API_URL=${VITE_API_URL:-}
  - VITE_FEATURE_CHAT=${VITE_FEATURE_CHAT:-false}
  - VITE_FEATURE_PHOTOS=${VITE_FEATURE_PHOTOS:-false}
  - VITE_FEATURE_MATERIALS=${VITE_FEATURE_MATERIALS:-false}
  - VITE_FEATURE_EXPENSES=${VITE_FEATURE_EXPENSES:-false}
  - VITE_FEATURE_ATTENDANCE=${VITE_FEATURE_ATTENDANCE:-false}
```

> [!IMPORTANT]
> Si cambias un `VITE_FEATURE_*` para producción en `docker-compose.yml`, debes reconstruir el contenedor frontend (`docker compose up -d --build frontend`).

---

## 4. Despliegue en La Torre (CI/CD) o en nube (Railway + Vercel)

### Flujo automático actual (`.github/workflows/ci.yml`)
Al hacer `push` a `develop` o `main`, el runner `self-hosted` en La Torre:
1. Ejecuta `backend-tests` (`pnpm run build` + `pnpm test`).
2. Ejecuta `frontend-tests` (`pnpm test -- --run`).
3. Si ambos pasan, el job `deploy` copia `/home/felix2/env/gosyt-backend.env` a `./backend/.env` (y `gosyt-frontend.env` a `./.env` si existe), levanta `mongo` y `postgres`, espera 20 s y reconstruye `docker compose up -d --build`.

### Si despliegas separado en nube (Railway / Render + Vercel)
- **Backend (Railway/Render):** configura `DATABASE_URL` (PostgreSQL), `USERDB`/`PASSWORDDB`/`DB_NAME`/`DB_HOST` (o `MONGO_URI` de Atlas), `NODE_ENV=production`, `FRONTEND_URL` (URL real de Vercel), `JWT_SECRET`, `JWT_REFRESH_SECRET`, `STRIPE_*`, `RESEND_*`, `CLOUD_*`.
- **Frontend (Vercel):** configura `VITE_API_URL=https://<tu-backend>` y los `VITE_FEATURE_*` deseados.
- **CORS:** verifica que el origen exacto del frontend esté en `FRONTEND_URL` (o en la lista permitida de `backend/src/server.ts` y `backend/src/sockets/socketServer.ts`).
