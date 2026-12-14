# MVP-F10 — Casos de Prueba Obligatorios

---

## 1. Backend (Jest)

Crear `backend/src/__tests__/services/attendance.service.test.ts`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `ATT-01` | Técnico asignado registra su entrada | Crea registro con `checkInAt`, `checkOutAt = null`, emite `attendance:updated` |
| `ATT-02` | El mismo técnico intenta registrar otra entrada teniendo una abierta | `409 Conflict` |
| `ATT-03` | Técnico no líder intenta marcar entrada/salida para otro compañero | `403 Forbidden` |
| `ATT-04` | Técnico designado como `liderId` marca entrada/salida de un compañero asignado | Permitido (`201`/`200`) |
| `ATT-05` | Técnico no asignado a la orden intenta registrar entrada | `403 Forbidden` |
| `ATT-06` | Hacer `check-out` sobre una jornada ya cerrada | `409 Conflict` |
| `ATT-07` | Cálculo de `duracionMinutos` entre `08:00` y `10:45` | `duracionMinutos === 165` |
| `ATT-08` | Reporte por rango de fechas para otra empresa | Solo devuelve filas del `companyId` del JWT |

---

## 2. Frontend (Vitest)

Crear `frontend/src/features/work-orders/__tests__/AttendanceTab.test.tsx` (y actualizar `WorkOrderDetailModal.test.tsx` si corresponde):

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-ATT-01` | `VITE_FEATURE_ATTENDANCE=false` en `OrderDetailTabs` | No muestra la pestaña `"Asistencia"` |
| `FE-ATT-02` | `VITE_FEATURE_ATTENDANCE=true` con jornada cerrada vs abierta | Muestra `"Registrar Entrada"` cuando cerrada, `"Registrar Salida"` + badge `"En obra"` cuando abierta |
| `FE-ATT-03` | Usuario `tecnico` no líder vs `liderId`/`jefe` | Solo el líder/jefe/owner ve el selector de otros técnicos de la cuadrilla |
