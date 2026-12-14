# MVP-F06 — Chat en Tiempo Real por Orden

> **Estado:** ✅ Completada *(Detrás del feature flag `VITE_FEATURE_CHAT`, en `false` por defecto)*

---

## 1. Qué se construyó

1. **Persistencia híbrida:** `ChatMessage` en MongoDB (`backend/src/models/mongoDB/message.ts`) con índice `{ orderId: 1, createdAt: 1 }`, texto máx. 1500 chars y arreglo `readBy`. Antes de leer o escribir, `chatMessage.service.ts` valida existencia, `companyId` y asignación de técnico en PostgreSQL.
2. **Endpoints en `workOrder.routes.ts`:**
   - `GET /gosyt/orders/:id/messages`
   - `POST /gosyt/orders/:id/messages`
   - `POST /gosyt/orders/:id/messages/read`
3. **Tiempo real (`Socket.io`):** sala `order_${orderId}` (`chat:message`, `chat:typing`, `chat:messages_read`) y alerta `chat:new_message_alert` a `company_${companyId}`.
4. **Frontend (`ChatTab.tsx`, `useOrderChat.ts`, `useSocketChat.ts`):** separadores por fecha, actualización optimista con reintento, indicador de escritura, doble check de lectura, botón de silenciar audio, toast interactivo con enlace directo `?orderId=<id>&tab=chat` y badge de no leídos.
5. **Tests:** `chatMessage.service.test.ts` (Jest) y `ChatTab.test.tsx` (Vitest).

---

## 2. Dependencia de seguridad pendiente

- Reforzar validación JWT de `join:order` en `socketServer.ts` durante [`../MVP-F11A-endurecimiento/README.md`](../MVP-F11A-endurecimiento/README.md).
