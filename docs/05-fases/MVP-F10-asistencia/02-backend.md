# MVP-F10 — Guía de Implementación Backend

---

## Archivos a crear o modificar

1. `backend/src/models/postgreSQL/Attendance.pg.ts` *(nuevo)* + registrar en `dbPostgres.ts`.
2. `backend/src/repositories/postgreSQL/attendance.repository.pg.ts` *(nuevo)*.
3. `backend/src/services/postgreSQL/attendance.service.ts` *(nuevo)*.
4. `backend/src/controllers/attendance.controller.ts` *(nuevo)*.
5. `backend/src/routes/workOrder.routes.ts` *(subrutas `/:id/attendances/...`)* + ruta de reporte `GET /gosyt/orders/attendances/report` (colocar **antes** de rutas con `/:id` si comparte router, o montar router dedicado `/gosyt/attendances` en `server.ts`).
6. `backend/src/utils/responseBuilder.ts` *(añadir `attendance?: ...`)*.

---

## Contratos de API (middlewares: `AuthenticateToken`, `checkSubscription`, `VerifyRole(...)`)

### 1. `GET /gosyt/orders/:id/attendances`
- Roles: `owner`, `supervisor`, `tecnico` (validando asignación si es `tecnico`).
- Devuelve historial de entradas/salidas de la orden + totales de minutos por técnico y si algún técnico tiene jornada abierta actualmente.

### 2. `POST /gosyt/orders/:id/attendances/check-in`
- Roles: `owner`, `supervisor`, `tecnico`.
- **Body:** `{ "userId"?: number, "novedad"?: string }`
- **Reglas:**
  1. Si `role === 'tecnico'` y el usuario **no** es `liderId` de la orden: `targetUserId = actorId` (si envía otro `userId` distinto → `403 Forbidden`).
  2. Si es `liderId`, `jefe` u `owner`: puede enviar `targetUserId` de cualquier técnico asignado a esa orden (validar que pertenezca a `order.tecnicos` o sea `liderId`; si no → `400`).
  3. Verificar si existe algún registro con `{ companyId, userId: targetUserId, checkOutAt: null }`: si existe → `409 Conflict("El técnico ya tiene una jornada abierta sin cerrar")`.
  4. Crear fila con `checkInAt = new Date()` y emitir `attendance:updated` a `order_${orderId}`.

### 3. `PATCH /gosyt/orders/:id/attendances/:attendanceId/check-out`
- Roles: `owner`, `supervisor`, `tecnico`.
- **Body:** `{ "novedad"?: string }`
- **Reglas:**
  1. Verificar que el registro pertenece a `workOrderId` y `companyId` → `404`.
  2. Si `attendance.checkOutAt !== null` → `409 Conflict("Esta jornada ya fue cerrada")`.
  3. Permisos: `tecnico` no líder solo puede cerrar su propio `userId` (`403`).
  4. Guardar `checkOutAt = new Date()`, calcular `duracionMinutos`, concatenar o actualizar `novedad` si se envió, y emitir `attendance:updated` a `order_${orderId}`.

### 4. `GET /gosyt/attendances/report` *(o `/gosyt/orders/attendances/report`)*
- Roles: `owner`, `supervisor`.
- **Query:** `?from=2026-12-01&to=2026-12-15&userId=...`
- Agrupa minutos trabajados en `America/Bogota` por técnico y orden para alimentar futuras exportaciones de nómina.
