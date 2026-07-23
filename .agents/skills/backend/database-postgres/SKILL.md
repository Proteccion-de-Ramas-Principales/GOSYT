---
name: database-postgres
description: Reglas y convenciones para usar Sequelize con PostgreSQL en GOSYT. Aplica esta skill al crear o modificar modelos, relaciones, seeds o queries.
---

# Base de Datos Relacional — PostgreSQL + Sequelize

## Modelos

- Todos los modelos de PostgreSQL se definen con decoradores de `sequelize-typescript`.
- Los archivos van en `backend/src/models/pg/` con la extensión `.pg.ts`.
- Siempre anotar el `tableName` explícitamente en `@Table({ tableName: 'nombre_tabla' })`.

### Ejemplo de Modelo

```ts
@Table({ tableName: "subscriptions", timestamps: true })
export class SubscriptionPg extends Model {
  @Column(DataType.ENUM("trial", "active", "expired", "canceled"))
  status!: "trial" | "active" | "expired" | "canceled";

  @ForeignKey(() => CompanyPg)
  @Column(DataType.INTEGER)
  companyId!: number;

  @BelongsTo(() => CompanyPg)
  company!: CompanyPg;
}
```

## Normas Críticas

1. **NUNCA** agregar una columna `@Column` para almacenar datos **calculados en el tiempo** (ej. `daysRemaining`). Esos se calculan al vuelo en el Service.
2. Si un campo es calculado pero lo necesitas en el modelo de TypeScript (solo para tipar), usa `@Column(DataType.VIRTUAL)`.
3. **NUNCA** usar `sync({ force: true })` fuera de entornos de desarrollo. Para cambios de esquema en producción, usar Migrations.
4. Para renombrar una columna, ejecutar manualmente `ALTER TABLE ... RENAME COLUMN`. Sequelize `sync({ alter: true })` **NO** maneja renombrados, solo adiciones y eliminaciones.
5. Para insertar datos iniciales, usar `findOrCreate` (idempotente). NUNCA usar `create` a secas para seeds, ya que duplicará datos.

## Seeds (Datos Iniciales)

```ts
// Patrón correcto: idempotente
for (const item of dataArray) {
  await ModelPg.findOrCreate({
    where: { name: item.name },
    defaults: item,
  });
}
```

## Relaciones Comunes en GOSYT

```
CompanyPg (1) ----< SubscriptionPg (N)
CompanyPg (1) ----< UserPg (N)
SubscriptionPg (N) >---- PlanPg (1)
```

## Columnas de Nombres en PostgreSQL

- Las columnas en la BD usan `camelCase` (configurado así en el proyecto).
- Si renombras un campo en el modelo, debes también renombrarlo manualmente en la BD con `ALTER TABLE`.
