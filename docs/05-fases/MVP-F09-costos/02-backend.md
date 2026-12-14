# MVP-F09 — Guía de Implementación Backend

---

## Archivos a crear o modificar

1. `backend/src/models/postgreSQL/Expense.pg.ts` *(nuevo)* + registrar en `dbPostgres.ts`.
2. `backend/src/repositories/postgreSQL/expense.repository.pg.ts` *(nuevo)*.
3. `backend/src/services/postgreSQL/expense.service.ts` *(nuevo)*.
4. `backend/src/controllers/expense.controller.ts` *(nuevo)*.
5. `backend/src/routes/workOrder.routes.ts` *(subrutas `/:id/expenses/...`)*.
6. `backend/src/utils/responseBuilder.ts` *(añadir `expense?: ...` o `expensesSummary?: ...`)*.

---

## Contratos de API (middlewares: `AuthenticateToken`, `checkSubscription`, `VerifyRole(...)`)

### 1. `GET /gosyt/orders/:id/expenses`
- Roles: `owner`, `supervisor`, `tecnico` (validando asignación si es `tecnico`).
- Devuelve:
  ```json
  {
    "success": true,
    "message": "Costos obtenidos",
    "data": {
      "expenses": [ ... ],
      "summary": {
        "moneda": "COP",
        "estimado": 500000,
        "cotizadoAprobado": 420000,
        "gastadoAprobado": 310000,
        "gastadoPendiente": 45000,
        "desviacion": -190000
      }
    }
  }
  ```

### 2. `POST /gosyt/orders/:id/expenses`
- Roles: `owner`, `supervisor`, `tecnico` (asignado).
- Acepta `multipart/form-data` (`upload.single('comprobante')`, máx. 10 MB, imagen o PDF; el archivo es **opcional**).
- Validaciones:
  - `concepto` no vacío, `monto > 0` (`400` si es `<= 0` o `NaN`).
  - Un `tecnico` **no** puede crear registros con `clase: 'cotizacion'` (`403 Forbidden`).
  - Estado inicial automático en servidor: `'pendiente'` si `role === 'tecnico'`; `'aprobado'` si `role === 'owner' || role === 'jefe'`.
- Si hay archivo, subir a Cloudinary en carpeta `gosyt/company_${companyId}/orders/${orderId}/expenses`.
- Emitir `expenses:updated` a `order_${orderId}`.

### 3. `PATCH /gosyt/orders/:id/expenses/:expenseId/review`
- Roles: `owner`, `supervisor`.
- **Body:** `{ "estado": "aprobado" | "rechazado", "motivoRechazo"?: string }`
- Si `estado === 'rechazado'` y falta `motivoRechazo` → `400`.
- Registra `aprobadoPorId = actorId`, notifica al `registradoPorId` y emite `expenses:updated`.

### 4. `DELETE /gosyt/orders/:id/expenses/:expenseId`
- Roles: `owner`, `supervisor`, `tecnico`.
- Regla para `tecnico`: solo puede borrar si `registradoPorId === actorId` **y** `estado === 'pendiente'` (`403` si ya fue aprobado/rechazado o es de otro).
- Borra de PG y destruye `comprobantePublicId` en Cloudinary si existe.
