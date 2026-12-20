# MVP-F07 — Guía de Implementación Frontend

---

## Archivos a crear o modificar

1. `frontend/src/features/work-orders/types/evidence.types.ts` *(nuevo)*.
2. `frontend/src/features/work-orders/api/evidences.api.ts` *(nuevo, con `request()` enviando `FormData` para el `POST`)*.
3. `frontend/src/lib/queryKeys.ts` *(añadir `evidences: (orderId: number) => ['order-evidences', orderId] as const`)*.
4. `frontend/src/features/work-orders/hooks/TanStack-Query/`:
   - `useOrderEvidencesQuery.ts`
   - `useUploadEvidencesMutation.ts`
   - `useDeleteEvidenceMutation.ts`
5. `frontend/src/features/work-orders/hooks/WebSockets/useSocketEvidences.ts` *(escucha `evidence:created` y `evidence:deleted` en `order_${orderId}` e invalida `evidences(orderId)`)*.
6. `frontend/src/features/work-orders/components/detail/tabs/PhotosTab.tsx` *(reemplazar el placeholder actual)*.
7. `frontend/src/features/work-orders/components/detail/WorkOrderDetailModal.tsx` *(verificar que pasa `order` a `PhotosTab` cuando `isFeatureEnabled("PHOTOS")` sea `true`)*.

---

## Diseño funcional de `PhotosTab.tsx`

1. **Zona de carga compacta (arriba):**
   - Selector de etapa (`General`, `Antes`, `Durante`, `Después`).
   - Input de comentario opcional (`maxLength={500}`).
   - Selector de archivos múltiple (`accept="image/jpeg,image/png,image/webp,application/pdf"`) con validación en cliente de máximo 5 archivos y 10 MB por archivo antes de subir.
   - Previsualización de miniaturas seleccionadas antes de hacer clic en `"Subir evidencias"` (y recordar limpiar el `input[type=file]` con `useRef`, ver `.agents/skills/react-useref-file-input/SKILL.md`).
2. **Galería agrupada por día:**
   - Agrupar por fecha (`Hoy`, `Ayer`, o `dd MMM yyyy`) usando `createdAt`.
   - Badge de etapa (`Antes`, `Durante`, `Después`) y autor + hora.
   - Si es PDF (`mimeType === 'application/pdf'` o `tipo === 'documento'`), mostrar tarjeta con icono `FileText` de Lucide y botón abrir/descargar en nueva pestaña.
   - Si es imagen, clic abre modal Lightbox simple en pantalla completa.
   - Botón eliminar (papelera) visible solo si `user.role === 'owner' || user.role === 'jefe' || evidence.uploadedBy === user.id`, con confirmación SweetAlert2 (`swal.ts`).
3. **Estados:** skeleton mientras carga, estado vacío amigable con icono `Camera`, y toast de error si falla la subida.
