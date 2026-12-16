# MVP-F11A — Endurecimiento de Seguridad y WebSockets

> **Estado:** ✅ Completada *(Integrada en `develop` vía PR #67 `6ace6255`)*

---

## 1. Qué se construyó

1. **Autenticación JWT y aislamiento de salas en Socket.io (`backend/src/sockets/socketServer.ts`):**
   - Middleware `io.use(...)` validando `auth.token` (o `Authorization: Bearer ...`) en el handshake con `jwt.verify` y guardando el usuario en `socket.data.user`.
   - Asignación automática desde el servidor a `company_${user.companyId}`, `user-socket-${user.id}` y `superadmin_global` (para `superadmin`).
   - Bloqueo de `join:company` ajeno, validación de empresa y asignación/liderazgo en `join:order` vía PostgreSQL, y verificación de sala en `chat:typing`.
   - `lead.service.ts` acotado a `getIO().to('superadmin_global').emit('client:verified', ...)`.
2. **Frontend (`AuthContexts.tsx`, `SocketContext.tsx`):**
   - Envío de `accessToken` en `auth.token` al conectar Socket.io y actualización de `socket.auth` al refrescar token sin recrear la conexión.
3. **HTTP Hardening (`backend/src/middlewares/security.ts`, `backend/src/server.ts`):**
   - `app.set('trust proxy', 1)`, `helmet()`, limitadores `express-rate-limit` (`authLimiter`, `refreshLimiter`, `leadsLimiter`) en `/gosyt/login-users`, `/gosyt/register-owner`, `/gosyt/refresh` y `/gosyt/leads`.
   - Reducción de `express.json` / `urlencoded` de `'25mb'` a `'1mb'`.
4. **Tests:** `backend/src/__tests__/integration/security.hardening.test.ts` (5 pruebas) y `frontend/src/contexts/__tests__/SocketContext.test.tsx` (2 pruebas).
