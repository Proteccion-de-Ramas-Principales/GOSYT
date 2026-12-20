# MVP-F07 — Casos de Prueba Obligatorios

---

## 1. Backend (Jest)

Crear `backend/src/__tests__/services/evidence.service.test.ts`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `EV-01` | `owner`/`jefe`/`tecnico asignado` sube 2 imágenes válidas | Sube a Cloudinary en carpeta `company_X/orders/Y`, guarda 2 filas en `EvidencePg`, emite `evidence:created` |
| `EV-02` | Enviar sin archivos (`files = []`) | `400 BadRequest` |
| `EV-03` | Archivo con MIME no permitido (ej. `.exe` o `.zip`) o > 10 MB | Rechazo `400` antes de tocar Cloudinary |
| `EV-04` | Orden pertenece a otra empresa (`companyId` distinto) | `404 NotFound`, sin llamadas a Cloudinary |
| `EV-05` | Técnico **no** asignado intenta listar, subir o borrar | `403 Forbidden` |
| `EV-06` | Técnico asignado intenta borrar evidencia subida por otro usuario | `403 Forbidden` |
| `EV-07` | `owner` borra evidencia de un técnico | Elimina registro en PG, destruye `publicId` en Cloudinary y emite `evidence:deleted` |
| `EV-08` | Falla BD al guardar después de subir a Cloudinary | Hace rollback llamando a `deleteImage(publicId)` |

---

## 2. Frontend (Vitest + Testing Library)

Crear `frontend/src/features/work-orders/__tests__/PhotosTab.test.tsx`:

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-EV-01` | `VITE_FEATURE_PHOTOS` en `false` en `OrderDetailTabs` | No muestra la pestaña `"Evidencias Fotográficas"` |
| `FE-EV-02` | `PhotosTab` sin evidencias | Muestra estado vacío |
| `FE-EV-03` | `PhotosTab` con evidencias agrupadas por día (fotos + PDF) | Muestra grupos por fecha, badge de etapa e ícono PDF |
| `FE-EV-04` | Botón eliminar según rol | Técnico ve papelera solo en sus propias evidencias; `owner`/`jefe` la ven en todas |
| `FE-EV-05` | Intentar adjuntar archivo > 10 MB | Muestra error de validación en cliente sin llamar a la API |
