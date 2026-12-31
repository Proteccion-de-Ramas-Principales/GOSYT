# 05 — Preparación de Railway: Pre-deploy, Migraciones y Healthcheck

> **Estado:** Guía operativa para configurar el servicio backend de GOSYT en Railway antes de abrir el piloto comercial de 7 empresas.  
> **Nota:** Esta documentación no modifica automáticamente el panel de Railway.

---

## 1. Comandos de servicio recomendados en Railway

| Campo en Railway | Valor recomendado | Propósito |
|---|---|---|
| **Build Command** | `pnpm --filter backend build` | Compila TypeScript a `backend/dist/` (`tsc`) |
| **Pre-deploy Command** | `cd backend && STORAGE_TARGET=external pnpm migrate:prod:safe` | Ejecuta `backup-pre-migrate.sh --then-migrate`: respalda PostgreSQL (`-Fc`), valida `pg_restore --list` + SHA-256 + cifrado AES-256-GCM y **solo si el respaldo es válido** ejecuta `pnpm migrate:prod:up` |
| **Start Command** | `cd backend && pnpm start` | Ejecuta `node dist/server.js` |
| **Healthcheck Path** | `/gosyt/health` | Verifica conectividad activa de PostgreSQL y MongoDB (HTTP `200 ok` / `503 degraded`) |

---

## 2. Garantías de arranque seguro (`dist/server.js`)

Al iniciar `node dist/server.js` en `NODE_ENV=production`:
1. **`validateEnvironmentOnStartup()`** valida `NODE_ENV`, `JWT_SECRET` y `JWT_REFRESH_SECRET` (`>= 32` chars y distintos), `FRONTEND_URL` (`https://` sin comodines ni credenciales), variables de PostgreSQL y MongoDB, y completitud de módulos opcionales (Stripe, Cloudinary, Resend).
2. **`connectPostgres()`** autentica sin ejecutar `sequelize.sync({ alter: true })` (desactivado en `staging` y `production`).
3. **`verifyMigrationsOnStartup()`** comprueba en solo lectura que `SequelizeMeta` existe y que `pending === []`.
4. **`seedPlans()`** sincroniza los 4 planes base sin tocar suscripciones ni pagos.
5. **`initSocketServer()` + `httpServer.listen()`** abre el puerto HTTP/WebSocket únicamente después de superar los pasos 1–4.

Si falla cualquier paso previo, `bootstrap()` propaga el error, cierra recursos y termina con código `1` sin abrir el puerto HTTP.

---

## 3. Regla crítica de pre-migración

- Si `backup-pre-migrate.sh --then-migrate` falla por conexión, `pg_dump`, `pg_restore --list` o falta de `BACKUP_ENCRYPTION_KEY`, el script termina con código `!= 0` y **no** invoca `pnpm migrate:prod:up`.
- En consecuencia, Railway detiene el despliegue antes de modificar el esquema de producción ni iniciar una versión incompatible.

---

## 4. Checklist manual en el panel de Railway (antes del piloto)

- [ ] Confirmar `NODE_ENV=production` y `FRONTEND_URL=https://<dominio-vercel-exacto>` (sin barra final).
- [ ] Confirmar `JWT_SECRET` y `JWT_REFRESH_SECRET` distintos y de al menos 32 caracteres.
- [ ] Confirmar `BACKUP_ENCRYPTION_KEY` (mínimo 16 caracteres) y `STORAGE_TARGET=external` si se usa `migrate:prod:safe` (además de contar con `pg_dump` / `pg_restore` / `psql` disponibles en la imagen o runner de pre-deploy).
- [ ] Configurar Healthcheck Path en `/gosyt/health`.
- [ ] Confirmar que `DATABASE_URL` y las variables de MongoDB Atlas (`USERDB`, `PASSWORDDB`, `DB_HOST`, `DB_NAME`) corresponden a producción y no a desarrollo.
