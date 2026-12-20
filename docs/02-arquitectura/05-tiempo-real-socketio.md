# 05 — Tiempo Real con Socket.io

GOSYT monta **Socket.io (`4.8.3`)** sobre el mismo servidor HTTP de Express en el puerto `4000` (`backend/src/sockets/socketServer.ts`).

---

## 1. Arquitectura actual

- El servidor inicializa `initSocketServer(httpServer)` en `backend/src/server.ts`.
- Cualquier servicio backend puede emitir eventos importando `getIO()` desde `backend/src/sockets/socketServer.ts`.
- En el frontend, `frontend/src/contexts/SocketContext.tsx` crea una única conexión cuando existe `user?.companyId`, y `frontend/src/hooks/useGlobalSocketListeners.ts` escucha los eventos globales para actualizar la caché de TanStack Query.

> [!WARNING]
> **Deuda de seguridad actual:** hoy `socketServer.ts` confía en `join:company` y `join:order` enviados por el cliente sin validar JWT ni pertenencia. Esto se corrige en [`MVP-F11A`](../05-fases/MVP-F11A-endurecimiento/README.md).

---

## 2. Salas existentes

| Sala | Quién se une | Uso |
|---|---|---|
| `company_${companyId}` | Todos los usuarios autenticados de una empresa | Órdenes (`created`, `assigned`, `status_changed`), alertas de chat y actualizaciones de empleados |
| `order_${orderId}` | Usuarios con el modal de detalle abierto en esa orden | Mensajes del chat en vivo, indicador `typing` y doble check de lectura |
| `user-socket-${userId}` | *(Referenciada en `notification.service.ts`, aún no unida en `socketServer.ts`)* | Notificaciones directas por usuario |

---

## 3. Inventario completo de eventos existentes

### Eventos Cliente → Servidor (escuchados en `socketServer.ts`)

| Evento | Payload | Qué hace el servidor |
|---|---|---|
| `join:company` | `companyId: number` | Une el socket a `company_${companyId}` |
| `join:order` | `orderId: number` | Une el socket a `order_${orderId}` |
| `leave:order` | `orderId: number` | Saca el socket de `order_${orderId}` |
| `chat:typing` | `{ orderId, userId, userName, isTyping }` | Reenvía `chat:typing` con `socket.to('order_' + orderId)` |

### Eventos Servidor → Cliente (emitidos desde los servicios)

| Evento | Sala destino | Servicio emisor | Qué hace el frontend |
|---|---|---|---|
| `order:created` | `company_${companyId}` | `workOrder.service.ts` | `useGlobalSocketListeners` invalida `workOrdersKeys.all` |
| `order:assigned` | `company_${companyId}` | `workOrder.service.ts` | Invalida órdenes + muestra notificación en vivo si aplica al usuario |
| `order:status_changed` | `company_${companyId}` | `workOrder.service.ts` | Invalida órdenes + notifica cambio de estado |
| `chat:message` | `order_${orderId}` | `chatMessage.service.ts` | `useSocketChat` agrega/actualiza el mensaje en el chat abierto |
| `chat:new_message_alert` | `company_${companyId}` | `chatMessage.service.ts` | `useGlobalSocketListeners` reproduce sonido, invalida `chatKeys.order(id)` y muestra toast interactivo |
| `chat:messages_read` | `order_${orderId}` | `chatMessage.service.ts` | `useSocketChat` actualiza el doble check (`readBy`) |
| `employee:updated` | `company_${companyId}` | `user.service.ts` | Sincroniza cambios del empleado/perfil en la empresa |
| `client:verified` | Broadcast global (`getIO().emit(...)`) | `lead.service.ts` | `useSocketLead` en `AdminMainPage` recarga leads y avisa al `superadmin` |
| `new-notification` | `user-socket-${userId}` | `notification.service.ts` | ⚠️ Sala aún no suscrita en `socketServer.ts`; pendiente conectar en `MVP-F11A`/`F11` |
