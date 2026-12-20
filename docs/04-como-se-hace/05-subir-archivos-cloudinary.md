# 05 — Cómo Subir Archivos a Cloudinary con Multer en Memoria

GOSYT **no guarda binarios en PostgreSQL, MongoDB ni en el disco del servidor en producción**: recibe archivos en RAM con `multer.memoryStorage()` y los envía por stream a **Cloudinary**.

---

## 1. Cómo está implementado hoy (ejemplo real: avatares)

1. **Ruta (`backend/src/routes/user.routes.ts`):**
   ```ts
   import multer from "multer";
   const upload = multer({ storage: multer.memoryStorage() });

   routerUser.put("/:id", AuthenticateToken, checkSubscription, ..., upload.single("avatar"), ...);
   ```
2. **Servicio Cloudinary (`backend/src/services/postgreSQL/cloudinay.service.ts`):** *(nota: el nombre actual del archivo en el repo es `cloudinay.service.ts`, sin la `r`)*
   - `uploadImageFromBuffer(buffer)` usa `cloudinary.uploader.upload_stream({ folder: 'users' }, ...)`.
   - `deleteImage(publicId)` ejecuta `cloudinary.uploader.destroy(publicId)`.

---

## 2. Cómo reutilizarlo en módulos nuevos (`MVP-F07` y `MVP-F09`)

1. **Parametriza la carpeta sin romper lo existente:**
   ```ts
   export const uploadBufferToCloudinary = (
     buffer: Buffer,
     folder = 'users',
     resourceType: 'image' | 'raw' | 'auto' = 'auto'
   ): Promise<{ secure_url: string; public_id: string }> => {
     return new Promise((resolve, reject) => {
       const uploadStream = cloudinary.uploader.upload_stream(
         { folder, resource_type: resourceType },
         (error, result) => {
           if (result) resolve({ secure_url: result.secure_url, public_id: result.public_id });
           else reject(error);
         }
       );
       uploadStream.end(buffer);
     });
   };
   ```
   Mantén `uploadImageFromBuffer(buffer)` llamando a `uploadBufferToCloudinary(buffer, 'users', 'image')` para no romper `user.service.ts`.

2. **Configura límites y filtro MIME en `multer`:**
   ```ts
   const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

   export const uploadEvidenceMiddleware = multer({
     storage: multer.memoryStorage(),
     limits: { fileSize: 10 * 1024 * 1024, files: 5 }, // 10 MB por archivo, máx. 5 por petición
     fileFilter: (_req, file, cb) => {
       if (ALLOWED_MIMES.includes(file.mimetype)) cb(null, true);
       else cb(new Error('Tipo de archivo no permitido'));
     },
   });
   ```

3. **Guarda siempre `url` y `publicId` en PostgreSQL:**
   - Si no guardas `publicId`, después no podrás borrar el archivo de Cloudinary al eliminar una evidencia o destruir una empresa en `MVP-F12`.

4. **En el Frontend:**
   - Envía `FormData` (NO pongas manualmente `Content-Type: application/json`). Revisa cómo `frontend/src/services/http/request.ts` detecta `body instanceof FormData` para dejar que el navegador genere el `boundary`.
