# MVP-F11A — Endurecimiento de Seguridad y WebSockets

> **Estado:** ⏳ Pendiente *(Recomendada como siguiente fase antes de exponer módulos nuevos)*
> **Rama sugerida:** `feat/mvp-f11a-endurecimiento` · **Depende de:** Etapa 1 y `MVP-F06` · **Estimación:** 1–2 días

---

## 1. Objetivo

Cerrar las brechas de seguridad activas detectadas en la auditoría del código actual: autenticación JWT obligatoria en Socket.io, aislamiento real de salas por empresa/orden, cabeceras HTTP con `helmet`, `express-rate-limit` en rutas sensibles y reducción del límite JSON global.

---

## 2. Historias de usuario

- Como **empresa cliente**, quiero tener la certeza de que otro usuario o script externo no pueda suscribirse por WebSocket a los eventos (`order:*`, `chat:*`) de mi empresa usando un `companyId` o `orderId` adivinado.
- Como **administrador del sistema**, quiero limitar intentos repetidos de login, OTP y refresh para frenar ataques de fuerza bruta y bots.

---

## 3. Alcance

### Entra
- Middleware JWT en el handshake de Socket.io (`io.use(...)` en `backend/src/sockets/socketServer.ts`).
- Unión automática del socket a `company_${user.companyId}` y `user-socket-${user.id}` en el servidor (ignorando cualquier `companyId` arbitrario enviado por el cliente).
- Validación en `join:order` de que la orden pertenezca a `socket.data.user.companyId` (y si es `tecnico`, que esté asignado o sea líder).
- Envío del `accessToken` desde `frontend/src/contexts/SocketContext.tsx` en `auth: { token }`.
- Instalación y configuración de `helmet` y `express-rate-limit` en `backend/src/server.ts` y rutas públicas/auth.
- Reducción de `express.json({ limit: '25mb' })` a `'1mb'` (las imágenes pesadas van por `multer`).

### NO entra
- Cambio de algoritmo de JWT o migración de cookies (el flujo `accessToken` 15m + `refreshToken` HttpOnly 7d ya funciona).
- Limpieza de archivos legacy ni auditoría E2E/responsive (eso va en [`MVP-F11`](../MVP-F11-validacion/README.md)).

---

## 4. Reglas de negocio y seguridad

1. Ningún socket sin token JWT válido puede establecer conexión (salvo que explícitamente se decida un canal público; hoy **ninguna** vista pública usa Socket.io).
2. `superadmin` no pertenece a una empresa operativa de órdenes, pero necesita escuchar `client:verified` en su panel; se le une a una sala dedicada `superadmin_global` en lugar de emitir `client:verified` a todos los clientes conectados.
3. Si el `accessToken` se renueva por `/gosyt/refresh`, el cliente Socket.io debe reconectarse o actualizar `socket.auth.token`.
4. Rate limit inicial recomendado: `/gosyt/login-users` (máx. 10 intentos / 15 min por IP), `/gosyt/leads/*` (máx. 10 / 15 min), `/gosyt/refresh` (máx. 30 / 15 min).

---

## 5. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **Nuevas dependencias npm en `backend/package.json`:** agregar `helmet` y `express-rate-limit` (`AGENTS.md` exige justificar nuevas dependencias).
> 2. **Canal `client:verified` de `lead.service.ts`:** pasar de `getIO().emit('client:verified', ...)` (broadcast global a todas las empresas) a `getIO().to('superadmin_global').emit('client:verified', ...)` para evitar filtrar datos de nuevos leads a empresas clientes.
> 3. **Límite de `express.json`:** bajar de `'25mb'` a `'1mb'` (verificar que ningún endpoint actual envíe base64 > 1 MB por JSON; avatares y Excel ya usan `multer`).

---

## 6. Sub-fases sugeridas

- **Sub-fase A (WebSockets seguros):** middleware JWT en `socketServer.ts`, salas automáticas (`company_`, `user-socket-`, `superadmin_global`), validación de `join:order`, actualización de `SocketContext.tsx` y `lead.service.ts`.
- **Sub-fase B (HTTP Hardening):** `helmet`, `express-rate-limit`, ajuste de `express.json` y pruebas.
