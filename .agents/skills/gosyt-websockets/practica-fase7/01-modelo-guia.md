# 01 — Modelo de BD: IA y Analítica (Fase 7)

## Concepto

En esta fase NO creamos tablas completamente nuevas para cada dato generado por la IA.
La IA consulta los datos que **ya existen** (órdenes, usuarios, pagos).

**Lo que SÍ necesitamos guardar en BD:**

| Modelo | Propósito |
|--------|-----------|
| `AiQuery` (MongoDB) | Historial del chat con el asistente IA |
| `Alert` (PostgreSQL) | Alertas de predicción generadas por el cron job |

---

## Modelo 1: `AiQuery` en MongoDB

> ¿Por qué MongoDB y no PostgreSQL?
> El historial del chat es texto libre, crece indefinidamente,
> no tiene relaciones complejas → MongoDB es ideal.

### 📄 `backend/src/models/mongo/AiQuery.ts`

```typescript
// TODO: Importar Schema, model y Document de mongoose

// TODO: Definir la interface IAiQuery con estos campos:
// - companyId: number          ← para aislar por empresa
// - userId: number             ← quién hizo la pregunta
// - userMessage: string        ← pregunta del usuario
// - aiResponse: string         ← respuesta de la IA
// - tokensUsed: number         ← cuántos tokens consumió (para billing futuro)
// - createdAt: Date

// TODO: Crear el Schema con los campos de la interface
// Usar { timestamps: true } para que Mongoose maneje createdAt/updatedAt

// TODO: Exportar el modelo como AiQueryModel
```

---

## Modelo 2: `Alert` en PostgreSQL

### 📄 `backend/src/models/pg/Alert.pg.ts`

```typescript
// TODO: Importar los decoradores de sequelize-typescript:
// Table, Column, Model, PrimaryKey, AutoIncrement, AllowNull, DataType, ForeignKey, BelongsTo

// TODO: Importar CompanyPg y UserPg

// TODO: Crear la clase AlertPg con estos campos:
// @PrimaryKey @AutoIncrement: id
// @AllowNull(false) tipo: 'sobrecarga' | 'anomalia' | 'prediccion'
// @AllowNull(false) mensaje: string   ← texto legible del alerta
// @AllowNull(false) severidad: 'baja' | 'media' | 'alta'
// isRead: boolean (default: false)  ← para marcar como leída
// @ForeignKey(() => CompanyPg) companyId: number
// @ForeignKey(() => UserPg)    targetUserId: number | null ← técnico afectado (si aplica)
// @CreatedAt createdAt: Date

// TODO: Agregar decorador @Table({ tableName: 'alerts', timestamps: true })
// TODO: Agregar @BelongsTo para company
```

---

## ¿Qué hace el Cron Job con estos modelos?

```
Cada 6 horas:
  predictionJob.ts ejecuta
    → cuenta órdenes activas por técnico
    → si técnico tiene > 5 órdenes activas:
        await AlertPg.create({
            tipo: 'sobrecarga',
            mensaje: `Técnico Juan tiene 7 órdenes activas`,
            severidad: 'alta',
            companyId: X,
            targetUserId: tecnicoId
        })
        → Socket.io emite 'alert:new' a la sala company_X
```

---

## Tests de los Modelos

### 📄 `backend/src/__tests__/unit/models/Alert.model.test.ts`

```typescript
// TODO: Test que Alert.create() funciona con campos válidos
// TODO: Test que Alert.create() falla si falta companyId (NOT NULL constraint)
// TODO: Test que severidad solo acepta 'baja' | 'media' | 'alta' (ENUM constraint)
// TODO: Test que isRead viene en false por defecto
```

---

## Checklist de Implementación

- [ ] Crear `AiQuery.ts` en `models/mongo/`
- [ ] Crear `Alert.pg.ts` en `models/pg/`
- [ ] Registrar `AlertPg` en `dbPostgres.ts` (array de modelos)
- [ ] Registrar `AiQueryModel` en `dbClient.ts` (si usas conexión centralizada)
- [ ] Verificar que `sync({ alter: true })` crea la tabla `alerts` en PostgreSQL
- [ ] Escribir los tests de modelos
