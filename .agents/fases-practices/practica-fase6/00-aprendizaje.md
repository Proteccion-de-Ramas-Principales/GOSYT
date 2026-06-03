# 📚 Fase 6 — Órdenes de Trabajo + Chat en Tiempo Real: Cómo se Conecta Todo

## ¿Qué vamos a construir?

Esta es la fase central de GOSYT — el core del negocio:

| Feature                   | Descripción                                                  |
| ------------------------- | ------------------------------------------------------------ |
| 📋 Órdenes de trabajo     | Crear, asignar, cambiar estado, cerrar con evidencia         |
| 💬 Chat en vivo por orden | Cada orden tiene su propio chat en tiempo real con Socket.io |
| 📸 Evidencias             | Subir fotos/archivos al completar la orden (Cloudinary)      |
| ⏰ Prórrogas              | Extender el plazo de una orden sin cerrarla                  |
| 🔁 Reapertura             | Reabrir una orden ya cerrada si hay problema                 |
| 📊 Control de carga       | Ver cuántas órdenes activas tiene cada técnico               |

---

## 🧱 Arquitectura: Cómo se Conecta Todo

```
┌─────────────────────────────────────────────────────────┐
│                    POSTGRES                              │
│   WorkOrder (órdenes)                                    │
│   Evidence (referencias a fotos en Cloudinary)          │
└─────────────────────────────────────────────────────────┘
           ↑ CRUD via Sequelize          ↑ Evidencias

┌─────────────────────────────────────────────────────────┐
│                    MONGODB                               │
│   ChatMessage { orderId, userId, text, createdAt }       │
└─────────────────────────────────────────────────────────┘
           ↑ Chat history                ↑ Messages nuevos

┌─────────────────────────────────────────────────────────┐
│                  SOCKET.IO                               │
│   Room: order_${orderId}  ← solo ven el chat de su orden│
│   Eventos: chat:message, order:status-changed           │
└─────────────────────────────────────────────────────────┘
```

### Flujo Completo: Crear y Asignar una Orden

```
1. Manager llena formulario en frontend
2. POST /orders  → orderController.create() → orderService.create()
3. orderService.create() → save in PostgreSQL
4. orderService emite: io.to('company_X').emit('order:created', order)
5. Técnico asignado ve la notificación en tiempo real
6. Owner ve la nueva orden en su lista sin recargar
```

### Flujo del Chat en Tiempo Real

```
1. Técnico abre la orden → frontend entra a la room: socket.emit('order:join', orderId)
2. Manager/técnico escribe en el chat
3. frontend → socket.emit('chat:send-message', { orderId, text })
4. Backend recibe el evento en socketServer.ts
5. Backend guarda el mensaje en MongoDB (ChatMessage)
6. Backend emite: io.to('order_X').emit('chat:message', messageData)
7. Todos los que están en la room reciben el mensaje
```

---

## 🛠️ Herramientas y Dependencias

### Ya instaladas (no hay que instalar nada nuevo)

- ✅ `socket.io` — para el chat en tiempo real
- ✅ `mongoose` — para guardar mensajes en MongoDB
- ✅ `sequelize-typescript` — para el modelo de órdenes en PostgreSQL
- ✅ `multer` + Cloudinary — para subir evidencias

### Diferencia: ¿Por qué MongoDB para el chat y PostgreSQL para la orden?

| Dato                                           | BD         | Razón                                                                  |
| ---------------------------------------------- | ---------- | ---------------------------------------------------------------------- |
| Orden de trabajo (id, estado, fechas, técnico) | PostgreSQL | Es relacional, se cruza con usuarios, pagos, empresa                   |
| Mensajes del chat                              | MongoDB    | Crecen ilimitadamente, son texto libre, no tienen relaciones complejas |
| Evidencias (foto URL)                          | PostgreSQL | Solo guardamos la URL de Cloudinary + referencia a la orden            |

---

## 📁 Archivos Nuevos que Crearás

### Backend

```
backend/src/
├── models/
│   ├── postgreSQL/
│   │   ├── WorkOrder.pg.ts      ← modelo de la orden (ya referenciado en repos)
│   │   └── Evidence.pg.ts       ← url de la foto + referencia a orden
│   └── mongo/
│       └── ChatMessage.ts       ← mensajes del chat
├── repositories/
│   ├── workOrderRepository.pg.ts  ← ya tiene el esqueleto (01-repositorio-guia.md)
│   └── chatRepository.mongo.ts    ← CRUD de mensajes en MongoDB
├── services/
│   ├── workOrder.service.ts       ← ya tiene el esqueleto (02-servicio-guia.md)
│   └── chat.service.ts            ← lógica de chat
├── controllers/
│   └── workOrder.controller.ts    ← ya tiene el esqueleto (03-controller-guia.md)
├── sockets/
│   └── chatSocket.ts             ← maneja los eventos de chat (NUEVO)
└── routes/
    └── workOrder.routes.ts
```

### Frontend

```
frontend/src/
├── pages/dashboard/
│   ├── OrdersPage.tsx            ← lista de órdenes
│   └── OrderDetailPage.tsx       ← detalle + chat
├── hooks/
│   ├── useOrders.ts              ← CRUD de órdenes
│   └── useOrderChat.ts           ← hook del chat en tiempo real
└── components/orders/
    ├── OrderCard.tsx             ← tarjeta en la lista
    ├── OrderForm.tsx             ← formulario de creación
    ├── ChatPanel.tsx             ← panel del chat dentro de la orden
    └── EvidenceUpload.tsx        ← subir fotos al completar
```

---

## 💡 Concepto Clave: Rooms de Socket.io por Orden

```typescript
// Un técnico abre la orden 42
// El frontend emite:
socket.emit("order:join", 42);

// El backend tiene esto en chatSocket.ts:
socket.on("order:join", (orderId) => {
  socket.join(`order_${orderId}`);
  // Ahora este socket solo recibe mensajes de esta orden
});

// Cuando alguien escribe:
socket.on("chat:send-message", async ({ orderId, text }) => {
  const message = await chatService.saveMessage(orderId, userId, text);
  io.to(`order_${orderId}`).emit("chat:message", message);
  // Solo los que están en esta room reciben el mensaje
});
```

> **Diferencia con Fase 5:** En Fase 5 las rooms eran por empresa (`company_X`).
> En Fase 6, además de la room de empresa, cada orden tiene su propia room (`order_X`).

---

## 🗺️ Estados de una Orden

```
pendiente → asignada → en_progreso → completada
    ↑               ↓
    └── reabierta ←─┘ (si hay problema tras completar)

    * Cualquier estado puede ir a: cancelada
```

---

## ✅ Tests que Debes Escribir en Esta Fase

| Test                        | Tipo        | Qué verifica                                                  |
| --------------------------- | ----------- | ------------------------------------------------------------- |
| `workOrder.service.test.ts` | Unitario    | Que solo el owner/jefe puede crear órdenes                    |
| `chat.service.test.ts`      | Unitario    | Que los mensajes se guardan en MongoDB con el userId correcto |
| `workOrder.routes.test.ts`  | Integración | CRUD completo de órdenes via HTTP                             |
| `chat.socket.test.ts`       | Integración | Que `chat:message` solo llega a los que están en la room      |
| `orders-flow.cy.ts`         | E2E         | Flujo completo: crear orden → asignar → completar con foto    |

---

## 📖 Lecturas Recomendadas

1. **Socket.io Rooms** (ya documentado): `.agents/skills/gosyt-websockets/SKILL.md`
2. **Mongoose Schemas**: solo "defining your schema" en https://mongoosejs.com/docs/guide.html
3. **Sequelize Associations** (para incluir técnico en la orden): ya lo usaste en Fase 5 con `include: PlanPg`
