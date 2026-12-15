# MVP-F09 — Casos de Prueba Obligatorios

---

## 1. Backend (Jest)

Crear `backend/src/__tests__/services/expense.service.test.ts`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `COST-01` | Técnico asignado registra gasto con `monto: 25000` | Nace en estado `'pendiente'`, sube factura si existe, emite `expenses:updated` |
| `COST-02` | Técnico intenta registrar `clase: 'cotizacion'` | `403 Forbidden` |
| `COST-03` | `owner` registra gasto válido | Nace directamente en estado `'aprobado'` |
| `COST-04` | Enviar `monto <= 0` o concepto vacío | `400 BadRequest` |
| `COST-05` | Técnico intenta aprobar gasto o eliminar gasto ya `aprobado` | `403 Forbidden` |
| `COST-06` | `jefe` rechaza gasto sin `motivoRechazo` | `400 BadRequest` |
| `COST-07` | Cálculo de `summary` con 2 gastos aprobados, 1 pendiente, 1 rechazado y 1 cotización | El rechazado **no** suma ni en aprobado ni en pendiente; la cotización suma en `cotizadoAprobado` |
| `COST-08` | Orden de otra empresa | `404 NotFound` |

---

## 2. Frontend (Vitest)

Crear `frontend/src/features/work-orders/__tests__/CostsTab.test.tsx`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-COST-01` | `VITE_FEATURE_EXPENSES=false` en `OrderDetailTabs` | Oculta la pestaña `"Costos"` |
| `FE-COST-02` | Renderizar resumen y lista formateada en COP | Muestra tarjetas de totales y badges de estado (`pendiente`, `aprobado`, `rechazado`) |
| `FE-COST-03` | Botones Aprobar/Rechazar según rol | Visibles para `owner`/`jefe` en ítems pendientes; ocultos para `tecnico` |
