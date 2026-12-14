# MVP-F08 — Guía de Implementación Backend

---

## Archivos a crear o modificar

1. `backend/src/models/postgreSQL/MaterialRequest.pg.ts` y `MaterialItem.pg.ts` *(nuevos)* + registro en `dbPostgres.ts`.
2. `backend/src/repositories/postgreSQL/material.repository.pg.ts` *(nuevo)*.
3. `backend/src/services/postgreSQL/material.service.ts` *(nuevo)*.
4. `backend/src/controllers/material.controller.ts` *(nuevo)*.
5. `backend/src/routes/workOrder.routes.ts` *(agregar subrutas `/:id/materials/...`)* o `material.routes.ts` montado en `/gosyt/orders`.
6. `backend/src/utils/responseBuilder.ts` *(añadir `materialRequest?: ...`)*.

---

## Contratos de API (middlewares: `AuthenticateToken`, `checkSubscription`, `VerifyRole(...)`)

### 1. `GET /gosyt/orders/:id/materials`
- Roles: `owner`, `supervisor`, `tecnico` (si es técnico, validar que pertenezca a la orden).
- Verifica orden en `companyId` → `404` si no pertenece.
- Devuelve todas las solicitudes con sus `items`, `solicitadoPor` y `aprobadoPor`, ordenadas por `createdAt DESC`.

### 2. `POST /gosyt/orders/:id/materials`
- Roles: `owner`, `supervisor`, `tecnico` (asignado).
- **Body:**
  ```json
  {
    "notasGenerales": "Para tablero principal",
    "items": [
      { "descripcion": "Breaker 3x40A", "unidadMedida": "unidad", "cantidadSolicitada": 2 },
      { "descripcion": "Cable #10", "unidadMedida": "metro", "cantidadSolicitada": 25 }
    ]
  }
  ```
- **Validaciones:** `items` no vacío, cada `cantidadSolicitada > 0`, `descripcion` y `unidadMedida` no vacíos (`400` si falla).
- **Persistencia:** crear cabecera + ítems dentro de `sequelize.transaction`.
- **Efectos:** notificar a `owner`/`jefe` con `notificationService.notifyUsers` y emitir `materials:updated` a `order_${orderId}`.

### 3. `PATCH /gosyt/orders/:id/materials/:requestId/approve`
- Roles: `owner`, `supervisor`.
- Estado actual requerido: `'solicitado'` (si no → `409 Conflict`).
- **Body:** `{ "items": [{ "itemId": 1, "cantidadAprobada": 2 }] }` (si no se envía un ítem, validar que todos vengan o tomar `cantidadSolicitada`).
- Actualiza `estado = 'aprobado'`, `aprobadoPorId = actorId`.

### 4. `PATCH /gosyt/orders/:id/materials/:requestId/reject`
- Roles: `owner`, `supervisor`.
- Estado actual requerido: `'solicitado'`.
- **Body:** `{ "motivoRechazo": "Stock disponible en otra orden" }` (`400` si viene vacío).
- Actualiza `estado = 'rechazado'`, `aprobadoPorId = actorId`, `motivoRechazo`.

### 5. `PATCH /gosyt/orders/:id/materials/:requestId/dispatch`
- Roles: `owner`, `supervisor`.
- Estado actual requerido: `'aprobado'`.
- Actualiza `estado = 'despachado'`, `despachadoAt = new Date()`.

### 6. `PATCH /gosyt/orders/:id/materials/:requestId/receive`
- Roles: `owner`, `supervisor`, `tecnico` (asignado a la orden).
- Estado actual requerido: `'despachado'`.
- **Body:**
  ```json
  {
    "items": [
      { "itemId": 1, "cantidadRecibida": 1, "observacionesRecepcion": "Faltó 1 unidad en caja" }
    ]
  }
  ```
- **Regla de conciliación:** validar `cantidadRecibida >= 0`; si `Number(cantidadRecibida) !== Number(item.cantidadAprobada)` exigir `observacionesRecepcion` no vacío (`400`).
- Actualiza `estado = 'recibido'`, `recibidoAt = new Date()`, y notifica al `owner`/`jefe` si hubo diferencias.
