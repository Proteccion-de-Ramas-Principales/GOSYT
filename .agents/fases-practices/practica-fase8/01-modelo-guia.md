# 01 — Modelos de BD: Gamificación (Fase 8)

## Los 3 Modelos Nuevos

```
Badge (logro)  ←── TechnicianBadge ──→ UserPg (técnico)
                                           ↑
PointLog ─────────────────────────────────┘
OrderPg ─────────────────────────────────── (referencia)
```

---

## Modelo 1: `Badge.pg.ts` — Definición de Logros

### 📄 `backend/src/models/pg/Badge.pg.ts`

```typescript
// TODO: Importar Table, Column, Model, PrimaryKey, AutoIncrement, AllowNull, DataType
// de sequelize-typescript

// TODO: Decorador @Table({ tableName: 'badges', timestamps: false })
// (timestamps: false porque los logros son datos fijos, no cambian)

// TODO: Crear clase BadgePg que extiende Model<BadgePg>
// Campos:
// @PrimaryKey @AutoIncrement id: number
// @AllowNull(false) name: string            ← '🔥 En racha'
// @AllowNull(false) description: string     ← 'Completaste 10 órdenes sin retraso'
// @AllowNull(false) icon: string            ← emoji o nombre de icono
// @AllowNull(false) condition: string       ← 'orders_no_delay >= 10' (para referencia)
// @AllowNull(false) conditionValue: number  ← 10 (el número de la condición)
// @AllowNull(false) conditionType: string   ← 'orders_completed' | 'orders_no_delay' | 'avg_time_ratio'
```

---

## Modelo 2: `TechnicianBadge.pg.ts` — Logros Desbloqueados

### 📄 `backend/src/models/pg/TechnicianBadge.pg.ts`

```typescript
// TODO: Importar decoradores + ForeignKey + BelongsTo + CreatedAt
// TODO: Importar UserPg y BadgePg

// TODO: @Table({ tableName: 'technician_badges', timestamps: true })
// Clase TechnicianBadgePg:
// @PrimaryKey @AutoIncrement id: number
// @ForeignKey(() => UserPg)   userId: number
// @ForeignKey(() => BadgePg)  badgeId: number
// @CreatedAt                  awardedAt: Date   ← cuándo se ganó el logro

// TODO: Índice UNIQUE en (userId, badgeId) para evitar duplicados
// En sequelize: @Table({ tableName: 'technician_badges', indexes: [{ unique: true, fields: ['userId', 'badgeId'] }] })

// TODO: @BelongsTo para UserPg
// TODO: @BelongsTo para BadgePg (para poder hacer include y traer el nombre del logro)
```

---

## Modelo 3: `PointLog.pg.ts` — Historial de Puntos

### 📄 `backend/src/models/pg/PointLog.pg.ts`

```typescript
// TODO: Importar decoradores necesarios
// TODO: Importar UserPg y OrderPg

// TODO: @Table({ tableName: 'point_logs', timestamps: false })
// Clase PointLogPg:
// @PrimaryKey @AutoIncrement id: number
// @ForeignKey(() => UserPg)   userId: number     ← técnico que ganó los puntos
// @ForeignKey(() => OrderPg)  orderId: number    ← orden que generó los puntos
// @AllowNull(false)           points: number     ← cuántos puntos ganó
// @AllowNull(false)           reason: string     ← 'orden_completada' | 'bonus_tiempo' | 'bonus_calidad'
// @AllowNull(false)           earnedAt: Date

// TODO: @BelongsTo para UserPg y OrderPg
```

---

## Seed: Datos Iniciales de Badges

### 📄 `backend/src/seeds/badges.seed.ts`

```typescript
// TODO: Importar BadgePg

export const seedBadges = async () => {
    // TODO: Usar BadgePg.findOrCreate para cada badge
    // (findOrCreate es idempotente — se puede correr varias veces sin duplicar)
    
    const badges = [
        { name: '🌟 Primer Paso',  description: 'Completaste tu primera orden', conditionType: 'orders_completed', conditionValue: 1 },
        { name: '🔥 En Racha',    description: '10 órdenes sin retrasos',       conditionType: 'orders_no_delay',  conditionValue: 10 },
        { name: '⚡ Velocista',   description: 'Promedio 30% más rápido',        conditionType: 'avg_time_ratio',   conditionValue: 130 },
        { name: '💎 Pro',         description: '50 órdenes completadas',         conditionType: 'orders_completed', conditionValue: 50 },
        { name: '👑 Leyenda',     description: '200 órdenes completadas',        conditionType: 'orders_completed', conditionValue: 200 },
    ];

    // TODO: iterar y hacer findOrCreate por nombre
};
```

---

## Tests de los Modelos

### 📄 `backend/src/__tests__/unit/models/TechnicianBadge.model.test.ts`

```typescript
// TODO: Test que no se pueden crear dos TechnicianBadge con mismo (userId, badgeId)
// Verificar que lanza UniqueConstraintError de Sequelize

// TODO: Test que TechnicianBadge.create() funciona con datos válidos
// TODO: Test que include de Badge trae el name del logro
```

---

## Checklist de Implementación

- [ ] Crear `Badge.pg.ts`
- [ ] Crear `TechnicianBadge.pg.ts`
- [ ] Crear `PointLog.pg.ts`
- [ ] Registrar los 3 modelos en `dbPostgres.ts`
- [ ] Crear `badges.seed.ts`
- [ ] Ejecutar el seed al iniciar el servidor (llamar en `index.ts`)
- [ ] Verificar que las tablas se crean correctamente (logs de Sequelize)
- [ ] Escribir tests de modelos
