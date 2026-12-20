# 02 — Cómo Agregar un Endpoint REST

Usa esta guía cuando la tabla y el módulo ya existen y solo necesitas exponer una nueva acción HTTP.

---

## 1. Checklist de 5 pasos

1. **Servicio (`backend/src/services/...`):**
   - Escribe el método con parámetros tipados (`companyId`, `actorId`, `actorRole`, DTO).
   - Si falta un dato requerido, lanza `BadRequest("...")`.
   - Si el recurso no existe o pertenece a otra empresa, lanza `NotFound("...")`.
   - Si el rol/técnico no tiene permiso sobre ese recurso, lanza `Forbidden("...")`.
   - Devuelve `responseBuilder(true, "Mensaje claro", { ... })`.

2. **Repositorio (`backend/src/repositories/...`):**
   - Si necesitas una consulta nueva, agrégala al repositorio filtrando siempre por `companyId` (salvo rutas exclusivas de `superadmin`).

3. **Controlador (`backend/src/controllers/...`):**
   ```ts
   async miAccion(req: AuthenticatedRequest, res: Response, next: NextFunction) {
     try {
       if (!req.user) throw Unauthorized("Usuario no autenticado");
       const companyId = Number(req.user.companyId);
       const actorId = Number(req.user.id);
       const id = Number(req.params.id);
       if (Number.isNaN(id)) throw BadRequest("ID inválido");

       const result = await miService.miAccion(id, companyId, actorId, req.body);
       res.status(200).json(result);
     } catch (error) {
       next(error);
     }
   }
   ```

4. **Ruta (`backend/src/routes/...`):**
   ```ts
   router.patch(
     "/:id/mi-accion",
     AuthenticateToken,
     checkSubscription,       // Omitir solo en rutas públicas o de superadmin
     VerifyRole("owner", "supervisor"),
     (req, res, next) => miController.miAccion(req, res, next)
   );
   ```
   - Si es un archivo de rutas nuevo, móntalo en `backend/src/server.ts` **después** de `express.json()` (y siempre **antes** de `app.use(errorHandler)`).

5. **Cliente Frontend (`frontend/src/features/<dominio>/api/`):**
   - Llama al path relativo sin `/gosyt/` inicial (`orders/${id}/mi-accion`), porque `frontend/src/services/http/request.ts` antepone el prefijo `/gosyt/`.
