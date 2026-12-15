# MVP-F11 — Revisión de Base de Datos, Índices y Limpieza

Esta fase **no agrega módulos funcionales nuevos**; audita la salud del esquema y elimina modelos legacy.

---

## 1. Limpieza de esquemas legacy (previa aprobación)

Archivos sin uso detectados en la auditoría que deben eliminarse tras verificar `0` referencias activas (`rg`):
- `backend/src/models/mongoDB/company.model.ts`
- `backend/src/models/mongoDB/evidencias.ts`
- `backend/src/models/mongoDB/orden.tareas.ts`
- `backend/src/repositories/mongoDB/companyRepository.ts`
- `backend/src/repositories/mongoDB/userRepository.ts`
- `backend/src/repositories/mongoDB/ordenes.tareas.ts`
- `backend/src/repositories/mongoDB/message.ts` *(el chat real usa `models/mongoDB/message.ts` directo desde `chatMessage.service.ts`)*
- `backend/src/routes/*.js` (`empleado.routes.js`, `evidence.routes.js`, `orden.tarea.routes.js`, `registre.login.demo.routes.js`)

---

## 2. Revisión de índices PostgreSQL y MongoDB

Siguiendo [`docs/performance-guide/01-indices-base-de-datos.md`](../../performance-guide/01-indices-base-de-datos.md):
- Verificar que todas las columnas de filtrado frecuente (`company_id`, `work_order_id`, `user_id`, `estado`, `created_at`) tienen índice en PostgreSQL.
- Verificar en MongoDB (`chatmessages`): índice `{ orderId: 1, createdAt: 1 }` y `{ companyId: 1 }`.
- Revisar estrategia futura para salir de `sequelize.sync({ alter: true })` hacia migraciones versionadas antes de tener gran volumen de clientes en producción.
