# 01 — Receta: Construir un Módulo Completo de Punta a Punta

Esta guía muestra el camino completo en GOSYT usando un ejemplo pequeño y ficticio: **"Notas técnicas por orden (`OrderNote`)"**.
Cuando construyas `MVP-F07`, `MVP-F08`, `MVP-F09` o `MVP-F10`, el esqueleto es exactamente el mismo.

---

## Paso 1: Modelo en PostgreSQL + registro en `dbPostgres.ts`

1. Crea `backend/src/models/postgreSQL/OrderNote.pg.ts`:
```ts
import {
  Table, Column, Model, PrimaryKey, AutoIncrement,
  AllowNull, DataType, ForeignKey, BelongsTo, CreatedAt, UpdatedAt,
} from 'sequelize-typescript';
import { CompanyPg } from './Company.pg';
import { WorkOrderPg } from './WorkOrder.pg';
import { UserPg } from './User.pg';

@Table({ tableName: 'order_notes', timestamps: true, underscored: true })
export class OrderNotePg extends Model {
  @PrimaryKey @AutoIncrement @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => CompanyPg) @AllowNull(false) @Column(DataType.INTEGER)
  companyId!: number;

  @ForeignKey(() => WorkOrderPg) @AllowNull(false) @Column(DataType.INTEGER)
  workOrderId!: number;

  @BelongsTo(() => WorkOrderPg)
  workOrder!: WorkOrderPg;

  @ForeignKey(() => UserPg) @AllowNull(false) @Column(DataType.INTEGER)
  authorId!: number;

  @AllowNull(false) @Column(DataType.TEXT)
  content!: string;

  @CreatedAt createdAt!: Date;
  @UpdatedAt updatedAt!: Date;
}
```
2. **Obligatorio:** registra `OrderNotePg` en **ambos** arrays `models: [...]` de `backend/src/config/dbPostgres.ts` (el bloque de `DATABASE_URL` y el de variables individuales).

---

## Paso 2: Repositorio (`backend/src/repositories/postgreSQL/`)

Solo consultas Sequelize. Siempre incluye `companyId` en el `where`:

```ts
// backend/src/repositories/postgreSQL/orderNote.repository.pg.ts
import { OrderNotePg } from '../../models/postgreSQL/OrderNote.pg';

class OrderNoteRepositoryPg {
  async create(data: { companyId: number; workOrderId: number; authorId: number; content: string }) {
    return OrderNotePg.create(data);
  }

  async findByOrder(workOrderId: number, companyId: number) {
    return OrderNotePg.findAll({
      where: { workOrderId, companyId },
      order: [['createdAt', 'DESC']],
    });
  }
}

export const orderNoteRepository = new OrderNoteRepositoryPg();
```

---

## Paso 3: Servicio (`backend/src/services/postgreSQL/`)

Aquí viven validaciones, permisos por orden, `httpError`, `responseBuilder` y eventos Socket.io:

```ts
// backend/src/services/postgreSQL/orderNote.service.ts
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { orderNoteRepository } from '../../repositories/postgreSQL/orderNote.repository.pg';
import { BadRequest, Forbidden, NotFound } from '../../utils/httpError';
import { responseBuilder } from '../../utils/responseBuilder';
import { getIO } from '../../sockets/socketServer';

class OrderNoteService {
  async createNote(orderId: number, companyId: number, userId: number, role: string, content: string) {
    if (!content?.trim()) throw BadRequest('La nota no puede estar vacía');

    const order = await workOrderRepository.findById(orderId, companyId);
    if (!order) throw NotFound('Orden no encontrada');

    if (role === 'tecnico') {
      const assigned = order.tecnicos?.some((t) => Number(t.id) === userId) || Number(order.liderId) === userId;
      if (!assigned) throw Forbidden('No estás asignado a esta orden');
    }

    const note = await orderNoteRepository.create({
      companyId,
      workOrderId: orderId,
      authorId: userId,
      content: content.trim(),
    });

    getIO().to(`order_${orderId}`).emit('order_note:created', note);
    return responseBuilder(true, 'Nota agregada', { orderNote: note } as any);
  }
}

export const orderNoteService = new OrderNoteService();
```
*(Nota: agrega `orderNote?: ...` en `backend/src/utils/responseBuilder.ts` para evitar el `as any`.)*

---

## Paso 4: Controlador y Rutas

1. **Controlador (`backend/src/controllers/orderNote.controller.ts`):** toma `companyId`, `id` y `role` de `req.user` (nunca del body), llama al servicio y pasa errores a `next(error)`.
2. **Rutas (`backend/src/routes/orderNote.routes.ts`):** usa `AuthenticateToken`, `checkSubscription` y `VerifyRole('owner', 'supervisor', 'tecnico')`.
3. **Montaje en `backend/src/server.ts`:** monta la ruta bajo `/gosyt/orders` (o añade los endpoints al final de `workOrder.routes.ts` si pertenecen a `/gosyt/orders/:id/...`).

---

## Paso 5: Frontend (`frontend/src/features/work-orders/`)

1. **Tipos** en `types/orderNote.types.ts`.
2. **API** en `api/orderNotes.api.ts` usando `request(...)` de `@/services/http/request`.
3. **Query Key** en `frontend/src/lib/queryKeys.ts` (ej. `orderNotes: (id: number) => ['order-notes', id] as const`).
4. **Hooks TanStack Query** en `hooks/TanStack-Query/useOrderNotesQuery.ts` y `useCreateOrderNoteMutation.ts`.
5. **UI + Feature Flag:** crea el componente dentro de `components/detail/tabs/`, protégelo con `isFeatureEnabled(...)` y respeta Tailwind + Lucide.

---

## Paso 6: Tests + Validación

1. Test unitario del servicio en `backend/src/__tests__/services/orderNote.service.test.ts` (mockeando repositorios y `getIO()`).
2. Test de componente en `frontend/src/features/work-orders/__tests__/`.
3. Corre `pnpm build && pnpm test` en `backend` y `pnpm lint && pnpm build && pnpm test -- --run` en `frontend`.
