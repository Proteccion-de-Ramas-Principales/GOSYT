# MVP-F09 — Guía de Implementación Frontend

---

## Archivos a crear o modificar

1. `frontend/src/features/work-orders/types/expense.types.ts` *(nuevo)*.
2. `frontend/src/features/work-orders/api/expenses.api.ts` *(nuevo; usa `FormData` en `POST` igual que `evidences.api.ts`)*.
3. `frontend/src/lib/queryKeys.ts` *(añadir `expenses: (orderId: number) => ['order-expenses', orderId] as const`)*.
4. `frontend/src/features/work-orders/hooks/TanStack-Query/`:
   - `useOrderExpensesQuery.ts`
   - `useCreateExpenseMutation.ts`
   - `useReviewExpenseMutation.ts`
   - `useDeleteExpenseMutation.ts`
5. `frontend/src/features/work-orders/hooks/WebSockets/useSocketExpenses.ts` *(escucha `expenses:updated` en `order_${orderId}`)*.
6. `frontend/src/features/work-orders/components/detail/tabs/CostsTab.tsx` *(reemplazar placeholder)*.

---

## Diseño funcional de `CostsTab.tsx`

1. **Tarjetas de resumen financiero (4 métricas arriba):**
   - `Estimado` (si existe) · `Cotizado` · `Gastado Aprobado` · `Pendiente por Aprobar`.
   - Formatear siempre moneda con `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.
2. **Formulario de registro:**
   - Para `owner`/`jefe`: toggle `Gasto` / `Cotización`. Para `tecnico`: solo `Gasto` (mostrar nota `"Quedará pendiente de aprobación"`).
   - Campos: Concepto, Categoría/Tipo, Monto (`COP`), Solicitud de material asociada (opcional, desplegable si existen solicitudes), Comprobante opcional (imagen/PDF).
3. **Listado de movimientos:**
   - Filtro rápido (`Todos`, `Gastos`, `Cotizaciones`, `Pendientes`).
   - Enlace `"Ver factura"` si tiene `comprobanteUrl`.
   - Botones `Aprobar` / `Rechazar` visibles solo para `owner`/`jefe` cuando `estado === 'pendiente'`.
   - Botón eliminar respetando la regla de permisos.
