# MVP-F10 — Guía de Implementación Frontend

---

## Archivos a crear o modificar

1. `frontend/src/features/work-orders/types/attendance.types.ts` *(nuevo)*.
2. `frontend/src/features/work-orders/api/attendances.api.ts` *(nuevo, funciones puras con `request()`)*.
3. `frontend/src/lib/queryKeys.ts` *(añadir `attendances: (orderId: number) => ['order-attendances', orderId] as const`)*.
4. `frontend/src/features/work-orders/hooks/TanStack-Query/`:
   - `useOrderAttendancesQuery.ts`
   - `useCheckInMutation.ts`
   - `useCheckOutMutation.ts`
5. `frontend/src/features/work-orders/hooks/WebSockets/useSocketAttendance.ts` *(escucha `attendance:updated` en `order_${orderId}`)*.
6. `frontend/src/features/work-orders/components/detail/OrderDetailTabs.tsx`:
   - Actualizar `DetailTabId`: `'resumen' | 'chat' | 'fotos' | 'materiales' | 'costos' | 'asistencia'`.
   - Agregar el tab `{ id: 'asistencia', label: 'Asistencia', icon: <Clock size={14} />, enabled: isFeatureEnabled('ATTENDANCE') }`.
7. `frontend/src/features/work-orders/components/detail/WorkOrderDetailModal.tsx`:
   - Renderizar `<AttendanceTab order={order} />` cuando `activeTab === 'asistencia'` e `isFeatureEnabled('ATTENDANCE')`.
8. `frontend/src/features/work-orders/components/detail/tabs/AttendanceTab.tsx` *(nuevo)*.

---

## Diseño funcional de `AttendanceTab.tsx`

1. **Panel de marcación rápida:**
   - Si el usuario actual es técnico asignado: botón verde **"Registrar Entrada"** (si no tiene jornada abierta) o botón rojo **"Registrar Salida"** (si tiene jornada abierta en esta orden, mostrando cronómetro/hora de inicio en `America/Bogota`).
   - Si el usuario es `owner`, `jefe` o `liderId`: selector de técnico asignado a la orden para marcar entrada/salida por su cuadrilla + campo opcional `"Novedad / Observación"`.
2. **Resumen y tabla/tarjetas de jornadas:**
   - Formatear fechas/horas con `timeZone: 'America/Bogota'`.
   - Mostrar duración legible (`2h 35m`, o badge pulsante `"En obra"` si `checkOutAt === null`).
   - Total acumulado de horas registradas en la orden.
