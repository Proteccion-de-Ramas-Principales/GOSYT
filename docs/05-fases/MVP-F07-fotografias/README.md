# MVP-F07 — Fotografías, Documentos y Evidencias por Orden

> **Estado:** 🟡 Base parcial *(El modelo `EvidencePg` ya existe, pero no tiene rutas TS montadas y `PhotosTab.tsx` es un placeholder)*
> **Rama sugerida:** `feat/mvp-f07-fotografias` · **Depende de:** `MVP-F03`, `MVP-F05`, `MVP-F11A` · **Feature flag:** `VITE_FEATURE_PHOTOS` · **Estimación:** 3 días

---

## 1. Objetivo

Permitir que técnicos, líderes, jefes y owners suban, consulten y eliminen fotografías y documentos (PDF) como evidencia de ejecución en cada orden de trabajo, almacenando los binarios en Cloudinary y mostrando una galería organizada por días dentro de `PhotosTab`.

---

## 2. Historias de usuario

- Como **técnico asignado**, quiero subir varias fotos del antes, durante y después de una reparación desde mi celular con un comentario breve.
- Como **jefe u owner**, quiero revisar la galería ordenada por fecha y ampliar cada foto en pantalla completa sin salir de la orden.
- Como **usuario responsable**, quiero eliminar una evidencia subida por error (si tengo permiso).

---

## 3. Alcance

### Entra
- Ampliación de `EvidencePg` y creación de repositorio, servicio, controlador y rutas bajo `/gosyt/orders/:id/evidences`.
- Subida múltiple con `multer` en memoria (máx. 5 archivos por envío, máx. 10 MB c/u) hacia Cloudinary en carpeta por empresa y orden.
- Evento Socket.io `evidence:created` y `evidence:deleted` a la sala `order_${orderId}`.
- Reemplazo del placeholder `PhotosTab.tsx` por galería agrupada por fecha, preview antes de subir, visor/lightbox y eliminación.

### NO entra
- Edición/recorte de imágenes en el navegador o compresión pesada con Canvas (se apoya en optimización automática de entrega de Cloudinary).
- Captura offline sin internet (Etapa 3 congelada).

---

## 4. Reglas de negocio y permisos

1. **Aislamiento multiempresa:** toda consulta verifica primero que la orden pertenezca a `req.user.companyId`.
2. **Permiso por rol sobre la orden:**
   - `owner` y `jefe`: pueden ver, subir y eliminar evidencias en cualquier orden de su empresa.
   - `tecnico`: **solo** en órdenes donde esté asignado o sea `liderId`; además solo puede eliminar evidencias que él mismo haya subido (`uploadedBy === userId`), salvo si un `owner`/`jefe` elimina cualquiera de su empresa.
3. **Tipos permitidos inicialmente:** imágenes (`image/jpeg`, `image/png`, `image/webp`) y documentos (`application/pdf`).

---

## 5. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **Ampliación del modelo `EvidencePg`:** añadir `companyId` (aislamiento directo), `comentario` (`STRING(500)` nullable), `etapa` (`ENUM('antes', 'durante', 'despues', 'general')`, default `'general'`), `mimeType` y `sizeBytes`.
> 2. **¿Video en el MVP o solo fotos + PDF?** Aunque el ENUM actual de `EvidencePg` incluye `'video'`, subir videos por memoria en servidor Node (`multer.memoryStorage`) consume mucha RAM; se recomienda restringir el MVP a imágenes (≤ 10 MB) y PDFs (≤ 10 MB), dejando video para una iteración futura con subida directa firmada a Cloudinary.
> 3. **Limpieza en Cloudinary:** al eliminar una orden (`DELETE /orders/delete/:id`) o una empresa (`MVP-F12`), borrar también sus `publicId` de `evidences` en Cloudinary.

---

## 6. Sub-fases sugeridas

- **Sub-fase A (Backend + Cloudinary):** ampliar `EvidencePg` y `cloudinay.service.ts`, implementar repositorio, servicio, controlador y endpoints `GET`/`POST`/`DELETE /gosyt/orders/:id/evidences`.
- **Sub-fase B (Frontend + Tiempo real):** activar `VITE_FEATURE_PHOTOS=true` en local, construir galería agrupada por día, subida múltiple, lightbox, listener `evidence:*` y tests.
