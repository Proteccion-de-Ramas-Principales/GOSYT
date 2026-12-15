# 04 — Cómo Agregar un Modelo Sequelize en PostgreSQL

---

## 1. Convenciones del proyecto en Sequelize-TS

Revisa los modelos existentes en `backend/src/models/postgreSQL/` (por ejemplo `WorkOrder.pg.ts` y `Notification.pg.ts`):

- Nombre de archivo: `PascalCase.pg.ts` (ej. `MaterialRequest.pg.ts`).
- Decorador `@Table`: usa `tableName` en `snake_case` plural, `timestamps: true` y `underscored: true` (así `workOrderId` se guarda como `work_order_id` en Postgres sin duplicar columnas).
- Dinero y cantidades decimales: usa **siempre `DataType.DECIMAL(12, 2)`** (o `(10, 2)`), **nunca `FLOAT`/`DOUBLE`** para evitar errores de redondeo en pesos colombianos o dólares.
- Aislamiento multiempresa: si la entidad pertenece a una empresa, incluye `@ForeignKey(() => CompanyPg) @AllowNull(false) companyId!: number;`.

---

## 2. Paso obligatorio: registrar el modelo en `dbPostgres.ts`

Abre `backend/src/config/dbPostgres.ts`. Verás que la instancia de `Sequelize` se construye en **dos ramas** (`process.env.DATABASE_URL ? new Sequelize(...) : new Sequelize({...})`).

Debes importar tu modelo y añadirlo en **AMBOS** arrays `models: [...]`.
Si lo añades en uno solo, funcionará en tu laptop y fallará en producción (o viceversa).

---

## 3. Advertencias importantes sobre `sequelize.sync({ alter: true })`

Actualmente `connectPostgres()` ejecuta `await sequelize.sync({ alter: true })` al arrancar:
- ✅ Agrega tablas nuevas y columnas `nullable` o con `@Default(...)` sin problemas.
- ⚠️ **Cuidado con columnas `@AllowNull(false)` sin `@Default` en tablas que ya tienen filas:** Postgres rechazará el `ALTER TABLE`. Solución: créala inicialmente con `@Default(...)` o `@AllowNull(true)` si ya existen registros en producción.
- ⚠️ **Cuidado con modificar valores de un `DataType.ENUM(...)` existente:** `sync({ alter: true })` en Postgres a veces falla al alterar `ENUM`s existentes; si necesitas cambiar opciones de un `ENUM`, considera validar en el servicio o migrar explícitamente en SQL antes de desplegar.
- ⚠️ **Destrucción en cascada (`MVP-F12`):** cada tabla nueva con `companyId` o `workOrderId` debe agregarse también al servicio de eliminación en cascada de empresas en `MVP-F12` (para que no bloquee el borrado por clave foránea).
