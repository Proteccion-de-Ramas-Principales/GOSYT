# MVP-F08 — Casos de Prueba Obligatorios

---

## 1. Backend (Jest)

Crear `backend/src/__tests__/services/material.service.test.ts`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `MAT-01` | Técnico asignado crea solicitud con 2 ítems válidos | Crea cabecera + ítems en transacción, estado `solicitado`, notifica y emite socket |
| `MAT-02` | Crear solicitud con `items: []` o `cantidadSolicitada <= 0` | `400 BadRequest` |
| `MAT-03` | Técnico intenta aprobar o rechazar solicitud | `403 Forbidden` |
| `MAT-04` | `jefe` intenta marcar `despachado` una solicitud aún `solicitado` (sin aprobar) | `409 Conflict` |
| `MAT-05` | Rechazar sin `motivoRechazo` | `400 BadRequest` |
| `MAT-06` | Recibir con `cantidadRecibida < cantidadAprobada` sin `observacionesRecepcion` | `400 BadRequest` |
| `MAT-07` | Recibir con diferencia + observación válida | Pasa a `recibido`, guarda cantidades y notifica |
| `MAT-08` | Orden de otra empresa | `404 NotFound` |

---

## 2. Frontend (Vitest)

Crear `frontend/src/features/work-orders/__tests__/MaterialsTab.test.tsx`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-MAT-01` | `VITE_FEATURE_MATERIALS=false` en `OrderDetailTabs` | Pestaña `"Materiales"` oculta |
| `FE-MAT-02` | Renderizar solicitud `solicitado` como `tecnico` vs `owner` | El `tecnico` no ve botones Aprobar/Rechazar; `owner` sí |
| `FE-MAT-03` | Agregar 2 ítems y enviar formulario de solicitud | Llama a mutación con los 2 ítems |
| `FE-MAT-04` | Mostrar recepción con diferencia | Renderiza alerta visual de discrepancia y observación |
