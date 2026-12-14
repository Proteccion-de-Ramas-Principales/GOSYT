# MVP-F07 — Guía de Implementación Backend

---

## Archivos a crear o modificar

1. `backend/src/models/postgreSQL/Evidence.pg.ts` *(actualizar campos aprobados)*.
2. `backend/src/services/postgreSQL/cloudinay.service.ts` *(añadir helper parametrizado por carpeta y `resource_type`, manteniendo `uploadImageFromBuffer` para avatares)*.
3. `backend/src/repositories/postgreSQL/evidence.repository.pg.ts` *(nuevo)*.
4. `backend/src/services/postgreSQL/evidence.service.ts` *(nuevo)*.
5. `backend/src/controllers/evidence.controller.ts` *(reemplazar el código comentado legacy por la clase TypeScript limpia)*.
6. `backend/src/routes/workOrder.routes.ts` *(montar `/:id/evidences`, igual que se montó Chat `/:id/messages`)*.
7. `backend/src/utils/responseBuilder.ts` *(agregar `evidence?: ...`)*.

---

## Orden de construcción y reglas clave

### 1. Cloudinary (`cloudinay.service.ts`)
- Carpeta destino: `gosyt/company_${companyId}/orders/${orderId}`.
- Para PDF (`application/pdf`) usar `resource_type: 'auto'` (o `'raw'` si se prefiere descarga directa; `'auto'` permite vista previa en Cloudinary).
- Si falla la inserción en PostgreSQL después de subir a Cloudinary, hacer rollback llamando a `deleteImage(public_id)` para no dejar archivos huérfanos en Cloudinary.

### 2. Contratos de API (bajo `/gosyt/orders`)

Middlewares comunes en los 3 endpoints:
`AuthenticateToken`, `checkSubscription`, `VerifyRole('owner', 'supervisor', 'tecnico')`.

#### `GET /gosyt/orders/:id/evidences`
- Verifica que la orden `:id` exista en `companyId` (`workOrderRepository.findById`). Si no → `404`.
- Si `role === 'tecnico'`, verifica que esté asignado o sea líder. Si no → `403`.
- Devuelve listado ordenado por `createdAt DESC`, incluyendo `uploader: { id, firstName, firstLastName, avatar }` (sin `passwordHash`).

#### `POST /gosyt/orders/:id/evidences`
- Middleware `multer` en memoria: `upload.array('files', 5)` con `fileSize: 10 * 1024 * 1024` y `fileFilter` (solo `jpeg`, `png`, `webp`, `pdf`).
- Campos opcionales en `req.body`: `comentario` (máx. 500 chars), `etapa` (`antes | durante | despues | general`).
- Si `!req.files || req.files.length === 0` → `400 BadRequest('Debes adjuntar al menos un archivo')`.
- Sube cada buffer a Cloudinary, crea las filas en `EvidencePg` (idealmente en transacción PG), emite `getIO().to(\`order_\${orderId}\`).emit('evidence:created', createdEvidences)` y responde `201`.

#### `DELETE /gosyt/orders/:id/evidences/:evidenceId`
- Verifica orden en `companyId` → `404`.
- Busca evidencia por `evidenceId` y `workOrderId` → `404` si no existe.
- Permiso: si `role === 'tecnico'` y `evidence.uploadedBy !== actorId` → `403 Forbidden('Solo puedes eliminar tus propias evidencias')`.
- Borra de PostgreSQL primero, luego llama a `deleteImage(evidence.publicId)` y emite `evidence:deleted` con `{ orderId, evidenceId }` a `order_${orderId}`.
