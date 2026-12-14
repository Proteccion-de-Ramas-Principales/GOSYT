# MVP-F08 — Guía de Implementación Frontend

---

## Archivos a crear o modificar

1. `frontend/src/features/work-orders/types/material.types.ts` *(nuevo)*.
2. `frontend/src/features/work-orders/api/materials.api.ts` *(nuevo, con `request()`)*.
3. `frontend/src/lib/queryKeys.ts` *(añadir `materials: (orderId: number) => ['order-materials', orderId] as const`)*.
4. `frontend/src/features/work-orders/hooks/TanStack-Query/`:
   - `useOrderMaterialsQuery.ts`
   - `useCreateMaterialRequestMutation.ts`
   - `useMaterialTransitionMutation.ts` (aprobar, rechazar, despachar, recibir)
5. `frontend/src/features/work-orders/hooks/WebSockets/useSocketMaterials.ts` *(escucha `materials:updated` en `order_${orderId}`)*.
6. `frontend/src/features/work-orders/components/detail/tabs/MaterialsTab.tsx` *(reemplazar placeholder)*.
7. Subcomponentes recomendados dentro de `components/detail/tabs/materials/`:
   - `MaterialRequestForm.tsx` (formulario dinámico para agregar/quitar N filas de ítems)
   - `MaterialRequestCard.tsx` (muestra estado con badge, tabla comparativa `Solicitada | Aprobada | Recibida` y botones según rol y estado)
   - `MaterialReceiveModal.tsx` o formulario inline de conciliación.

---

## Reglas de UI

- Badges de estado claros: `Solicitado` (azul), `Aprobado` (ámbar), `Despachado` (violeta), `Recibido` (verde), `Rechazado` (rojo).
- Si `cantidadRecibida < cantidadAprobada`, resaltar la fila con un badge de advertencia `"Diferencia en recepción"` y mostrar las observaciones.
- Ocultar botones de Aprobar/Rechazar/Despachar para `tecnico`; mostrar `"Confirmar recepción"` cuando la solicitud está en `despachado`.
- Funcionar en móvil sin desbordamiento horizontal (en `MaterialRequestCard`, usar lista compacta de ítems en móvil y tabla en `sm+`).
