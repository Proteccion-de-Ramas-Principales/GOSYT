# MVP-F12 — Guía de Implementación Backend

---

## Archivos a crear o modificar

1. `backend/src/repositories/postgreSQL/superAdmin.repository.pg.ts` *(nuevo)* — consultas multiempresa agregadas (conteo usuarios/órdenes, listado con suscripción y plan) + método `destroyCompanyCascade`.
2. `backend/src/services/postgreSQL/superAdminCompany.service.ts` *(nuevo)* — reglas de negocio de empresas, planes manuales, KPIs y cascada.
3. `backend/src/controllers/superAdmin.controller.ts` *(ampliar)* — nuevos métodos delegando al nuevo servicio.
4. `backend/src/routes/superAdmin.routes.ts` *(ampliar)* — añadir endpoints manteniendo los 4 existentes de leads sin romperlos.
5. `backend/src/utils/responseBuilder.ts` — añadir campos opcionales para métricas y listado/detalle de empresas (o tipar la respuesta).

---

## Contratos de API (todos bajo `/gosyt/superadmin`, middlewares: `AuthenticateToken`, `VerifyRole('superadmin')`)

### 1. `GET /gosyt/superadmin/metrics` (Sub-fase C)
- **Respuesta 200:**
  ```json
  {
    "success": true,
    "message": "Métricas globales obtenidas",
    "data": {
      "metrics": {
        "totalCompanies": 14,
        "activeCompanies": 10,
        "trialCompanies": 5,
        "paidActiveCompanies": 5,
        "suspendedCompanies": 2,
        "expiredSubscriptions": 2,
        "estimatedMrrUsd": 340,
        "planDistribution": { "demo": 5, "basic": 2, "intermediate": 2, "advanced": 1 }
      }
    }
  }
  ```

### 2. `GET /gosyt/superadmin/companies` (Sub-fase A)
- **Query params opcionales:** `search` (nombre empresa), `status` (`all | trial | active | expired | canceled | suspended`), `page` (default `1`), `limit` (default `20`).
- **Respuesta 200:** lista de empresas con `plan.name`, `subscription.status`, `subscription.expiresAt`, `isActive`, `usersCount` (activos), `ordersCount`, `createdAt`.

### 3. `GET /gosyt/superadmin/companies/:id` (Sub-fase A)
- **Errores:** `404` si no existe.
- **Respuesta 200:** detalle de empresa + dueño (`owner`), resumen de usuarios por rol, últimas órdenes (conteo por estado), suscripción y últimos pagos (`PaymentPg`).

### 4. `PATCH /gosyt/superadmin/companies/:id/subscription` (Sub-fase B)
- **Body:**
  ```json
  {
    "planName": "intermediate",
    "status": "active",
    "extendDays": 30,
    "expiresAt": null
  }
  ```
- **Reglas:**
  - Si envían `planName`, buscar `PlanPg` por `name`; si no existe → `400`.
  - Si envían `extendDays` (> 0): calcular desde `max(now, currentExpiresAt) + extendDays` días (o desde `now` si `expiresAt` viene explícita).
  - Si la suscripción pasa a `active` o `trial` con fecha futura, asegurar `company.isActive = true` si corresponde (o dejar el control explícito).
- **Errores:** `400` datos inválidos, `404` empresa no encontrada.

### 5. `PATCH /gosyt/superadmin/companies/:id/status` (Sub-fase B)
- **Body:** `{ "isActive": false }`
- **Regla de seguridad:** si `Number(id) === Number(req.user.companyId)` → `400 BadRequest("No puedes suspender tu propia empresa")`.

### 6. `DELETE /gosyt/superadmin/companies/:id` (Sub-fase D)
- **Body:** `{ "confirmName": "Nombre Exacto de la Empresa" }`
- **Validaciones:**
  1. `Number(id) === Number(req.user.companyId)` → `400` (protección contra auto-borrado).
  2. Empresa no existe → `404`.
  3. `confirmName.trim() !== company.companyName.trim()` → `400 BadRequest("El nombre de confirmación no coincide")`.
- **Ejecución:**
  1. Transacción ACID en PostgreSQL borrando en el orden definido en `01-modelo-datos.md`.
  2. Después del `commit`, ejecutar limpieza en MongoDB (`ChatMessage.deleteMany`) y Cloudinary (`deleteImage`) envuelta en `try/catch`: si una limpieza externa falla, loguear en servidor (`console.error` con IDs pendientes) y devolver `200` con `warnings` en `data` indicando qué limpieza externa requiere revisión manual.

---

## Nota técnica sobre `WorkOrderTechnicianPg`

Verifica en `backend/src/models/postgreSQL/WorkOrderTechnician.pg.ts` que tiene `workOrderId` y `userId`. Borrar por `workOrderId: orderIds` y también `userId: userIds` asegura que no quede ninguna fila pivote si algún usuario estuvo ligado a otra orden.
