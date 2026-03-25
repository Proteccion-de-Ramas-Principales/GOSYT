# 00 — Modelo de BD: Órdenes y Evidencias (Fase 6)

## Los 2 Modelos en PostgreSQL + 1 en MongoDB

```
WorkOrderPg ──────────────── Evidence.pg.ts
     │                           (foto URL + ref a orden)
     ├── creadoPor → UserPg
     └── tecnicoId → UserPg

ChatMessage.ts (MongoDB)
     ├── orderId: number  ← referencia al WorkOrderPg.id
     └── userId: number   ← referencia al UserPg.id
```

---

## Modelo 1: `WorkOrder.pg.ts`

### 📄 `backend/src/models/pg/WorkOrder.pg.ts`

```typescript
// TODO: Importar decoradores de sequelize-typescript:
// Table, Column, Model, PrimaryKey, AutoIncrement, AllowNull, DataType,
// ForeignKey, BelongsTo, HasMany, CreatedAt, UpdatedAt

// TODO: Importar UserPg

// TODO: @Table({ tableName: 'work_orders', timestamps: true })
// Clase WorkOrderPg extends Model<WorkOrderPg>:

// @PrimaryKey @AutoIncrement
// id: number

// @AllowNull(false)
// titulo: string

// descripcion: string | null

// @AllowNull(false)
// @Column(DataType.ENUM('pendiente','asignada','en_progreso','completada','reabierta','cancelada'))
// estado: string   (default: 'pendiente')

// @Column(DataType.ENUM('baja','media','alta','urgente'))
// prioridad: string (default: 'media')

// @ForeignKey(() => UserPg) @AllowNull(false)
// creadoPor: number     ← owner/jefe que creó la orden

// @ForeignKey(() => UserPg)
// tecnicoId: number | null   ← puede crearse sin asignar aún

// @AllowNull(false)
// @ForeignKey(() => CompanyPg)
// companyId: number

// fechaLimite: Date | null    ← para prórrogas
// fechaCompletada: Date | null

// @BelongsTo(() => UserPg, { foreignKey: 'tecnicoId', as: 'tecnico' })
// @BelongsTo(() => UserPg, { foreignKey: 'creadoPor', as: 'creador' })

// @HasMany(() => EvidencePg)
// evidencias: EvidencePg[]
```

> **Nota sobre ENUM en Sequelize:** A diferencia de un string normal, ENUM valida
> en la BD que solo se inserten los valores permitidos. Si alguien intenta insertar
> estado: 'activo' (no está en el ENUM) → error automático de Sequelize.

---

## Modelo 2: `Evidence.pg.ts`

### 📄 `backend/src/models/pg/Evidence.pg.ts`

```typescript
// TODO: Campos:
// @PrimaryKey @AutoIncrement id: number
// @ForeignKey(() => WorkOrderPg) @AllowNull(false) workOrderId: number
// @ForeignKey(() => UserPg)      @AllowNull(false) uploadedBy: number
// @AllowNull(false) url: string          ← URL de Cloudinary
// @AllowNull(false) publicId: string     ← ID en Cloudinary (para eliminar)
// tipo: 'foto' | 'video' | 'documento'  (default: 'foto')
// @CreatedAt creadoEn: Date

// @BelongsTo(() => WorkOrderPg)
// @BelongsTo(() => UserPg)
```

---

## Modelo 3: `ChatMessage.ts` (MongoDB)

### 📄 `backend/src/models/mongo/ChatMessage.ts`

```typescript
import { Schema, model, Document } from "mongoose";

// TODO: Definir interface IChatMessage con:
// orderId: number       ← ID de la WorkOrder en PostgreSQL
// userId: number        ← ID del UserPg que envió el mensaje
// userName: string      ← Nombre del usuario (desnormalizado para no hacer join)
// userRole: string      ← 'owner' | 'jefe' | 'tecnico'
// text: string
// createdAt: Date

// TODO: Crear schema con los campos de la interface
// Agregar { timestamps: true } para que Mongoose maneje createdAt/updatedAt

// TODO: Agregar índice en orderId: { orderId: 1, createdAt: 1 }
// Razón: la query más frecuente es "dame todos los mensajes de la orden X, ordenados por fecha"
// Sin índice → Mongo escanea toda la colección → lento con miles de mensajes

// TODO: Exportar como ChatMessageModel
export const ChatMessageModel = model<IChatMessage>(
  "ChatMessage",
  chatMessageSchema,
);
```

---

## ¿Por qué guardar `userName` en MongoDB si ya está en PostgreSQL?

**Desnormalización intencional** en bases de datos no relacionales:

```
❌ Sin desnormalizar: cada vez que muestro el chat, tengo que hacer JOIN con PostgreSQL
   → 100 mensajes = 100 queries a PostgreSQL → muy lento

✅ Con desnormalizar: el nombre ya está guardado en el mensaje de MongoDB
   → 100 mensajes = 1 query a MongoDB → instantáneo
   → Trade-off: si el usuario cambia de nombre, los mensajes viejos muestran el nombre antiguo
   → Para un chat de trabajo: aceptable (el historial refleja quién era en ese momento)
```

---

## Checklist de Implementación — Modelos

- [ ] Crear `WorkOrder.pg.ts` con ENUM de estados correctamente tipado
- [ ] Crear `Evidence.pg.ts`
- [ ] Crear `ChatMessage.ts` con índice en orderId
- [ ] Registrar `WorkOrderPg` y `EvidencePg` en `dbPostgres.ts`
- [ ] Verificar que `sync({ alter: true })` crea las tablas en la BD de desarrollo
- [ ] Verificar logs de Sequelize: que no aparezcan errores de FK
