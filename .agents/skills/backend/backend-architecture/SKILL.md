---
name: backend-architecture
description: Arquitectura en capas del backend de GOSYT (Repository → Service → Controller). Usa esta skill cuando trabajes en cualquier módulo del servidor Node.js.
---

# Arquitectura del Backend GOSYT

## Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **ORM Relacional:** Sequelize (`sequelize-typescript`) → PostgreSQL
- **ODM No Relacional:** Mongoose → MongoDB
- **Autenticación:** JWT (jsonwebtoken) + bcryptjs

## Estructura de Carpetas

```
backend/src/
├── config/          # Conexiones a BD (dbPostgres.ts, dbClient.ts)
├── controllers/     # Capa HTTP: recibe req, llama al Service, devuelve res
├── services/        # Capa de negocio: lógica y reglas de la aplicación
├── repositories/    # Capa de datos: consultas Sequelize/Mongoose puras
├── models/
│   ├── pg/          # Modelos Sequelize (PostgreSQL)
│   └── mongo/       # Modelos Mongoose (MongoDB)
├── middlewares/     # authMiddleware, checkSubscription, errorHandler
├── routes/          # Rutas Express por dominio
├── seeds/           # Scripts de datos iniciales (idempotentes)
└── utils/           # httpError, tipos reutilizables
```

## Regla de Oro: Flujo de Capas

```
Request HTTP
    ↓
Router (routes/)
    ↓
Middleware (AuthenticateToken → checkSubscription → VerifyRole)
    ↓
Controller → llama Service
    ↓
Service → aplica lógica de negocio, llama Repository
    ↓
Repository → consulta Sequelize/Mongoose
    ↓
Response HTTP
```

## Normas Obligatorias

1. **NUNCA** poner consultas SQL/Sequelize directamente en un Controller o Service. Esas van en el Repository.
2. **NUNCA** poner lógica de negocio (como verificar fechas de expiración) en el Repository. Esa va en el Service.
3. Los Controllers SOLO llaman al Service y manejan el try/catch con `next(error)`.
4. El `try/catch` en el servicio es innecesario si solo re-lanza el error (`catch(e) { throw e }`). Elimínalo.
5. Todos los errores HTTP se lanzan con las funciones de `utils/httpError.ts` (ej. `throw NotFound(...)`, `throw Forbidden(...)`).
6. **NUNCA** usar `sync({ force: true })` en producción. Usar Migrations para cambios de esquema destructivos.
7. Siempre usar el punto de exportación singleton al final de cada clase:
   ```ts
   const myService = new MyService();
   export default myService;
   ```

## Convención de Nombres de Archivos

| Tipo       | Formato                   | Ejemplo                         |
| ---------- | ------------------------- | ------------------------------- |
| Controller | `nombre.Controllers.ts`   | `subscription.Controllers.ts`   |
| Service    | `nombre.service.postg.ts` | `subscription.service.postg.ts` |
| Repository | `nombreRepository.pg.ts`  | `subscriptionRepository.pg.ts`  |
| Model PG   | `Nombre.pg.ts`            | `Subscription.pg.ts`            |
| Routes     | `nombre.routes.ts`        | `subscription.routes.ts`        |
| Seed       | `nombre.seed.ts`          | `plans.seed.ts`                 |

---

## TODOs Pendientes (Fases Futuras)

### Bulk Upsert en Carga Masiva (Fase 5 → iteración futura)

**Estado actual:** `bulkUpload.service.ts` crea usuarios nuevos e ignora los ya existentes (por email).

**Comportamiento deseado:** Si un usuario del Excel ya existe, **actualizar** sus campos en vez de ignorarlo.

**Pasos para implementarlo:**

1. Agregar `updateByEmail(email: string, data: Partial<UserPg>)` en `userRepository.pg.ts`
2. En `bulkUpload.service.ts`, separar el array filtrado en dos grupos:
   ```typescript
   const toCreate = newUsers.slice(0, availableSlots);
   const toUpdate = usersToCreate.filter(u => existingEmails.includes(u.email));
   ```
3. Hacer el update en loop (o con `Promise.all`) — **nunca actualizar `passwordHash`**
4. Construir mensaje de respuesta con 3 contadores: `creados`, `actualizados`, `omitidos`

> ⚠️ No actualizar `passwordHash` en el upsert — el usuario ya tiene su contraseña activa.

