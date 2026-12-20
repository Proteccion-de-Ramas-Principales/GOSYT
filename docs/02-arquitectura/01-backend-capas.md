# 01 — Arquitectura Backend por Capas

El backend de GOSYT (`backend/src/`) es una API REST + WebSocket en **Node.js + Express + TypeScript** que sigue estrictamente una separación en **5 capas**.

---

## 1. Flujo completo de una petición HTTP

Ejemplo real: crear o consultar una orden de trabajo (`WorkOrder`).

```text
Cliente HTTP
   │
   ▼
1. server.ts            → app.use('/gosyt/orders', routerOrders)
   │
   ▼
2. routes/              → AuthenticateToken → checkSubscription → VerifyRole(...)
   workOrder.routes.ts    (si hay archivos: multer en memoria)
   │
   ▼
3. controllers/         → Extrae req.body, req.params, req.user (companyId, id, role).
   workOrder.controller.ts NO toma decisiones de negocio. Delega al servicio y pasa errores a next(error).
   │
   ▼
4. services/            → Lógica de negocio, validaciones de permisos/estados, transacciones,
   postgreSQL/            disparo de notificaciones y eventos Socket.io con getIO().
   workOrder.service.ts
   │
   ▼
5. repositories/        → Consultas a Sequelize (PostgreSQL) o Mongoose (MongoDB).
   postgreSQL/            Siempre filtra por companyId cuando es dato multiempresa.
   workOrder.repository.pg.ts
   │
   ▼
6. models/              → Definición de tablas/colecciones y relaciones.
   postgreSQL/WorkOrder.pg.ts
```

> [!IMPORTANT]
> **Regla de oro de capas:**
> - El **Controller** nunca importa un `Model` ni escribe consultas SQL/Mongo.
> - El **Repository** no conoce `req` ni `res` ni emite WebSockets.
> - Toda la lógica de negocio vive en el **Service**.

---

## 2. Manejo uniforme de errores (`AppError` + `httpError` + `errorHandler`)

En lugar de hacer `res.status(400).json(...)` dentro de servicios, en GOSYT se **lanzan errores tipados** desde `backend/src/utils/httpError.ts`:

- `BadRequest(msg)` → `400`
- `Unauthorized(msg)` → `401`
- `Forbidden(msg)` → `403`
- `NotFound(msg)` → `404`
- `Conflict(msg)` → `409`
- `InternalError(msg)` → `500`

El controlador envuelve la llamada en `try { ... } catch (error) { next(error); }`, y `backend/src/utils/errorHandler.ts` (montado al final de `server.ts`) transforma ese `AppError` en una respuesta JSON uniforme.

---

## 3. Formato estándar de respuestas (`responseBuilder.ts`)

Los servicios devuelven objetos construidos con `responseBuilder(success, message, data)` (`backend/src/utils/responseBuilder.ts`):

```json
{
  "success": true,
  "message": "Orden de trabajo creada exitosamente",
  "data": {
    "workOrder": { "id": 12, "numeroOrden": "ORD-2026-0412" }
  }
}
```

> [!NOTE]
> `responseBuilder.ts` tipa explícitamente las propiedades válidas dentro de `data` (`user`, `workOrder`, `notification`, `chatMessage`, `company`, `subscription`, `plan`, etc.).
> Cuando agregues un módulo nuevo (ej. `evidences`, `materials`, `expenses`, `attendances`), debes añadir su clave opcional en la firma de `responseBuilder.ts` (o crear un builder tipado compatible) para que TypeScript compile limpio.

---

## 4. Dos motores de base de datos y cómo se registran

- **PostgreSQL 16 (`backend/src/config/dbPostgres.ts`):** usa `sequelize-typescript`.
  - **Importante:** los modelos `.pg.ts` se registran **manualmente** en el array `models: [...]` de `dbPostgres.ts` (en **dos bloques**: cuando existe `DATABASE_URL` y cuando usa `POSTGRES_HOST`). Si olvidas uno de los dos, fallará en producción o en desarrollo.
  - Al arrancar (`connectPostgres()`), ejecuta `await sequelize.sync({ alter: true })`. Todavía **no** hay carpeta de migraciones SQL/Sequelize CLI.
- **MongoDB 4.4 (`backend/src/config/dbClient.ts`):** usa `mongoose`.
  - Si `MONGO_URI` está definida en `.env`, la usa directamente; si no, construye la cadena de MongoDB Atlas con `USERDB`, `PASSWORDDB`, `DB_HOST` y `DB_NAME`.
  - **Regla física de "La Torre":** no subir la imagen de MongoDB por encima de `4.4.29` en Compose porque el procesador del servidor de staging no soporta instrucciones AVX.

---

## 5. Código legacy que NO debes extender

En `backend/src/` existen restos de la primera versión antes de migrar a TypeScript + PostgreSQL:
- `backend/src/routes/*.js` (`empleado.routes.js`, `evidence.routes.js`, `orden.tarea.routes.js`, `registre.login.demo.routes.js`) — **no están montados** en `server.ts`.
- `backend/src/models/mongoDB/company.model.ts`, `evidencias.ts`, `orden.tareas.ts` y sus repositorios — **sin uso activo**.
- `backend/src/controllers/evidence.controller.ts` — todo su contenido está comentado.

Su limpieza definitiva está planificada en [`MVP-F11`](../05-fases/MVP-F11-validacion/README.md).
