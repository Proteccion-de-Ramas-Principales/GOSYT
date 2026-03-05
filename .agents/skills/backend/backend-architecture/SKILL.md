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
