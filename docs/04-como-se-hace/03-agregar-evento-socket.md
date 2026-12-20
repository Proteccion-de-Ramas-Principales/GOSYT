# 03 — Cómo Agregar un Evento Socket.io

> [!NOTE]
> Recuerda que el backend ya inicializó Socket.io en `backend/src/sockets/socketServer.ts`. Desde cualquier servicio puedes importar `getIO`.

---

## 1. Regla de oro antes de emitir

**Nunca emitas un evento antes de que PostgreSQL confirme el cambio.**
Si la operación falla después de emitir, los clientes verán datos falsos que no existen en la base de datos.

---

## 2. Paso a paso en Backend

1. **Elige la sala correcta:**
   - Para cambios de una empresa completa (órdenes en la tabla, empleados): `company_${companyId}`.
   - Para cambios dentro de una orden abierta (chat, fotos, materiales, costos, asistencia): `order_${orderId}`.
   - Para un usuario puntual (requiere conectar `user-socket-${userId}` en `MVP-F11A`): `user-socket-${userId}`.

2. **Emite desde el servicio:**
   ```ts
   import { getIO } from "../../sockets/socketServer";

   // Ejemplo después de guardar en BD:
   try {
     getIO().to(`order_${orderId}`).emit("evidence:created", evidence);
   } catch (err) {
     // Si Socket.io no está inicializado en un test unitario sin mock, no romper la lógica
     console.warn("Socket no disponible:", err);
   }
   ```
   *(En los tests Jest del servicio, mockea `../../sockets/socketServer` como en `workOrder.service.test.ts`.)*

3. **Si es un evento Cliente → Servidor nuevo** (como `chat:typing`), agrégalo dentro de `io.on("connection", ...)` en `backend/src/sockets/socketServer.ts` y valida en el servidor que `socket.data.user` pertenezca a esa empresa/orden (ver [`MVP-F11A`](../05-fases/MVP-F11A-endurecimiento/README.md)).

---

## 3. Paso a paso en Frontend

1. **Si afecta a toda la sesión** (ej. lista de órdenes), agrega el `socket.on(...)` y su `socket.off(...)` en el `cleanup` de `frontend/src/hooks/useGlobalSocketListeners.ts` e invalida la `queryKey` de TanStack Query.
2. **Si solo aplica cuando una pestaña/modal está abierto** (ej. `PhotosTab` o `ChatTab`), crea un hook en `features/<dominio>/hooks/WebSockets/` siguiendo el patrón de `useSocketChat.ts`:
   - Al montar: `socket.emit("join:order", orderId)` y registra `socket.on(...)`.
   - En el `return () => { ... }` del `useEffect`: **siempre** limpia con `socket.off(...)` y `socket.emit("leave:order", orderId)` para evitar listeners duplicados y fugas de memoria.
