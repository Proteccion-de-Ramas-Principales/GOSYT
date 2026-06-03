# 05 — Backend y Frontend: Chat por WebSockets (Fase 6)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
A diferencia de las órdenes (PostgreSQL + REST API), los mensajes de chat usarán **MongoDB** (por flexibilidad y volumen) y **Socket.io** (para el tiempo real).

La magia del Chat en GOSYT es el concepto de las **Rooms**. 
Antes teníamos `socket.join('company_42')`. Ahora el técnico, al abrir el detalle de una orden, hará `socket.join('order_X')`.
De esta forma, todo lo que se hable ahí es privado para los participantes de esa orden.

---

## 🛠️ Esqueleto para la Práctica

### 1. Modelo de MongoDB para el Mensaje
Crea `backend/src/models/mongo/ChatMessage.ts`

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage extends Document {
  orderId: number;     // El ID de la tabla WorkOrder en Postgres
  userId: number;      // Quién manda el mensaje
  text: string;
  createdAt: Date;
}

const chatMessageSchema = new Schema({
  // TODO 1: Completa los campos del Schema de Mongoose
  // (orderId es Number, userId es Number, text es String)
});

export const ChatMessageModel = mongoose.model<IChatMessage>('ChatMessage', chatMessageSchema);
```

### 2. El Servicio de Chat (El Gerente del Chat)
Crea `backend/src/services/chat.service.ts`

```typescript
import { ChatMessageModel } from '../models/mongo/ChatMessage';

export class ChatService {
    // TODO 1: saveMessage(orderId, userId, text)
    // 💡 Implementa la creación: ChatMessageModel.create({ ... })
    
    // TODO 2: getMessagesByOrder(orderId)
    // 💡 Implementa la lectura iterativa: ChatMessageModel.find({ orderId }).sort({ createdAt: 1 })
}

export const chatService = new ChatService();
```

### 3. Conexión de Socket.io
Modifica `backend/src/sockets/socketServer.ts` (Donde ya tienes el evento `join:company`)

```typescript
// Dentro de io.on('connection', (socket) => { ... })

// TODO 1: Crear evento para unirse a la sala de la orden
socket.on('join:order', (orderId) => {
    // 💡 Usa socket.join(`order_${orderId}`);
});

// TODO 2: Crear evento para recibir y reenviar un mensaje
socket.on('chat:send_message', async ({ orderId, userId, text }) => {
    // 💡 Pasos:
    // 1. Guardar en MongoDB: const newMsg = await chatService.saveMessage(...)
    // 2. Emitir a todos en la room: io.to(`order_${orderId}`).emit('chat:new_message', newMsg);
});
```

### 4. El Hook en React para Escuchar
Crea `frontend/src/hooks/useOrderChat.ts`

```typescript
import { useState, useEffect } from 'react';
import { socket } from '../services/socket';
import { api } from '../services/api';

export const useOrderChat = (orderId: number, currentUserId: number) => {
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        // TODO 1: Cargar el historial REST de la BD
        // api.get(`/orders/${orderId}/chat`).then(...)

        // TODO 2: Unirse a la Room en Socket.io
        // socket.emit('join:order', orderId)

        // TODO 3: Escuchar nuevos mensajes
        // socket.on('chat:new_message', (msg) => setMessages(prev => [...prev, msg]))

        return () => {
            // TODO 4: Cleanup
            // socket.off('chat:new_message');
            // socket.emit('leave:order', orderId); // Opcional, buena práctica
        };
    }, [orderId]);

    const sendMessage = (text: string) => {
        // TODO 5: Emitir el mensaje para que el backend lo guarde y lo rebote
        // socket.emit('chat:send_message', { orderId, userId: currentUserId, text })
    };

    return { messages, sendMessage };
};
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Si un Jefe está mirando el chat de la Orden 10, y el Técnico envía un mensaje en la Orden 11. ¿Llegará el evento a la pantalla del Jefe? ¿Por qué no?
2. ¿Por qué usamos `socket.emit('chat:send_message')` en el Frontend para enviar el texto en lugar de hacer un `api.post('/orders/chat')` convencional?
