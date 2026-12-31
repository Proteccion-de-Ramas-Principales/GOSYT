# 06 — Monitorización, Alertas y Respuesta a Incidentes (GOSYT)

> **Alcance:** Procedimiento operativo de observabilidad y manejo de incidentes para el piloto comercial de 7 empresas (Vercel + Railway + PostgreSQL + MongoDB Atlas + Cloudinary + Stripe + Resend).

---

## 1. Puntos de verificación de salud existentes

| Componente | Endpoint / Mecanismo | Qué comprueba | Respuesta esperada |
|---|---|---|---|
| **Backend API + BDs** | `GET /gosyt/health` ([health.routes.ts](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/backend/src/routes/health.routes.ts)) | `sequelize.authenticate()` (PostgreSQL) + `mongoose.connection.readyState === 1` (MongoDB) | `200` `{ success: true, status: "ok", services: { postgres: "up", mongo: "up" } }` · `503` `{ status: "degraded" }` si falla alguno |
| **Arranque seguro** | `bootstrap()` ([server.ts](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/backend/src/server.ts)) | `validateEnvironmentOnStartup()` → `connectPostgres()` → `verifyMigrationsOnStartup()` → `seedPlans()` | Si falla cualquier paso, no abre el puerto HTTP y termina con código `1` |
| **Errores HTTP** | `errorHandler()` ([errorHandler.ts](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/backend/src/utils/errorHandler.ts)) | Normaliza errores `AppError`, Mongoose, JWT (`401`) y red MongoDB (`503`) | En `staging`/`production` oculta `stack` en la respuesta HTTP |
| **Backups** | `backupAlert.ts` | Fallos de `manifest.json` o subida externa (pendiente de conectar en scripts Bash) | Correo sanitizado a `BACKUP_ALERT_EMAIL` / `ADMIN_EMAIL` |

---

## 2. Monitorización externa recomendada (sin costo inicial)

1. **Uptime externo (UptimeRobot / Better Stack):**
   - Monitor HTTP(S) cada **60 segundos** a `https://<tu-backend-railway>/gosyt/health`.
   - Condición de fallo: código distinto de `200` o texto `"status":"degraded"` durante 2 chequeos consecutivos.
   - Canal de alerta: correo del responsable técnico (`ADMIN_EMAIL`).
2. **Alertas nativas en proveedores:**
   - **Railway:** activar notificaciones por fallo de deploy o caída/reinicio continuo del servicio backend.
   - **Vercel:** notificaciones de fallo de build en `main` / `develop`.
   - **MongoDB Atlas:** alertas de conexiones cercanas al límite del tier o disco > 80 %.
   - **Stripe:** alerta en Dashboard ante webhooks con fallos repetidos (`POST /gosyt/payments/webhook`).

---

## 3. Clasificación de incidentes y playbook de respuesta

### Severidad P1 — Caída total del servicio o pérdida/corrupción de datos
- **Síntoma:** `/gosyt/health` no responde o devuelve `503` sostenido; usuarios de las 7 empresas no pueden iniciar sesión.
- **Acción inmediata:**
  1. Revisar logs recientes de Railway (`deploy` y runtime) para distinguir error de conexión PG/Mongo, fallo de migración o crash.
  2. Si hubo un despliegue reciente que falló en Pre-deploy (`migrate:prod:safe`), verificar que el respaldo pre-migración quedó sellado y **no** forzar `sync({ alter: true })`.
  3. Si existe corrupción de datos: detener tráfico o poner modo mantenimiento, validar el último respaldo en un entorno aislado con [restore-isolated.sh](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/scripts/backup/restore-isolated.sh) siguiendo [04-backups-y-recuperacion.md](file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/docs/06-operacion/04-backups-y-recuperacion.md) antes de cualquier recuperación.

### Severidad P2 — Degradación parcial (MongoDB, Cloudinary o Socket.IO)
- **Síntoma:** `/gosyt/health` devuelve `503` con `postgres: "up", mongo: "down"`, o fallan subidas de evidencias / chats en tiempo real.
- **Acción inmediata:**
  1. Si `mongo: "down"`: revisar estado del cluster en MongoDB Atlas, Network Access (IPs Railway) y credenciales (`USERDB`, `PASSWORDDB`, `DB_HOST`).
  2. Si fallan evidencias: revisar cuota y estado en Cloudinary; comprobar `CLOUD_NAME`, `API_KEY`, `API_SECRET`.
  3. Si falla chat en tiempo real: verificar en consola del navegador que `VITE_API_URL` apunta al backend HTTPS y que `FRONTEND_URL` coincide exactamente con el origen de Vercel (CORS WebSocket).

### Severidad P3 — Fallo de integraciones asíncronas (Stripe webhook / Resend)
- **Síntoma:** Pago completado en Stripe no actualiza plan, o correos de verificación/subsanación no llegan.
- **Acción inmediata:**
  1. **Stripe:** revisar *Developers → Webhooks → Attempts* en Stripe; confirmar firma `STRIPE_WEBHOOK_SECRET` y reenviar el evento desde el panel de Stripe.
  2. **Resend:** revisar *Logs* en Resend Dashboard y estado DNS (SPF/DKIM) del dominio remitente (`EMAIL_FROM`).

---

## 4. Registro post-incidente (para el piloto)

Tras resolver cualquier incidente P1/P2, documentar brevemente:
- Fecha/hora inicio y resolución (UTC).
- Causa raíz y empresas piloto afectadas.
- Si requirió rollback, migración correctiva o restauración desde respaldo.
- Acción preventiva aplicada para evitar recurrencia.
