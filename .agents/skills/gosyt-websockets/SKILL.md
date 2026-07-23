---
name: gosyt-websockets
description: Arquitectura, implementación y troubleshooting de WebSockets en GOSYT con Socket.io. Úsalo antes de agregar nuevos eventos en tiempo real.
---

# GOSYT — WebSockets con Socket.io

## Arquitectura General

GOSYT usa **rooms por `company_id`** para aislar los eventos entre empresas. Solo los clientes de la Empresa A reciben los eventos de la Empresa A.

```
Cliente conecta → emite "join:company" con companyId
                → servidor lo mete a room "company_42"
Servidor emite → io.to("company_42").emit("employee:updated", data)
                → solo clientes de esa empresa lo reciben
```

## Archivos Clave

| Archivo | Rol |
|---|---|
| `backend/src/sockets/socketServer.ts` | Inicialización del servidor WS + gestión de rooms |
| `backend/src/services/user.services.postg.ts` | Emite `employee:updated` tras actualizar en BD |
| `frontend/src/hooks/useSocket.ts` | Hook de React para conectar y escuchar eventos |
| `frontend/src/contexts/AuthContexts.tsx` | Usa `useSocket` y actualiza `employees` en tiempo real |

## Cómo Agregar un Nuevo Evento

### 1. Backend — emitir desde el servicio correspondiente

```typescript
// En el service que corresponda, después de la operación en BD:
import { getIO } from '../sockets/socketServer';

try {
    const room = `company_${companyId}`;
    getIO().to(room).emit('nombre:evento', payload);
} catch {
    console.warn('⚠️ WebSocket no disponible');
}
```

> **Regla:** siempre envolver en `try/catch`. Si el socket no está listo, no debe romper el response HTTP.

### 2. Frontend — escuchar desde el hook o contexto

```typescript
// En useSocket.ts, agregar dentro del useEffect:
socket.on('nombre:evento', (data: any) => {
    onNombreEvento(data); // callback recibido como prop
});
```

## Catálogo de Eventos

| Evento | Dirección | Cuándo |
|---|---|---|
| `join:company` | FE → BE | Al conectar el socket |
| `employee:updated` | BE → FE | Tras `PATCH /users/:id` |
| `employee:created` *(pendiente)* | BE → FE | Tras `POST /users` |
| `order:assigned` *(Fase 6)* | BE → FE | Al asignar una orden |
| `chat:message` *(Fase 6)* | BE ↔ FE | Mensajes en tiempo real |

## Troubleshooting

### El frontend no recibe eventos

1. Verificar en DevTools → Network → WS que hay una conexión activa a `ws://localhost:4000`
2. Verificar que el frontend emitió `join:company` (ver log en consola del backend)
3. Verificar que el `companyId` del room en el backend coincide con el del frontend
   - Backend emite a `company_42` (número)
   - Frontend se unió a `company_42` (mismo número, no string `"42"`)

### CORS bloqueando la conexión WebSocket

El `socketServer.ts` ya incluye los origins permitidos en su config de CORS. Si hay un nuevo dominio de producción, agregar `FRONTEND_URL` al array de `allowedOrigins` dentro de `initSocketServer`.

### El socket se desconecta constantemente

Verificar que el cliente pasa `reconnection: true` (está configurado por defecto en Socket.io). En Docker, el proxy de Nginx puede cerrar conexiones idle. Agregar en Nginx:

```nginx
proxy_read_timeout 3600;
proxy_send_timeout 3600;
```

## Escalado a Múltiples Instancias (Fase 8)

Con un Load Balancer y múltiples contenedores Node.js, las rooms no se comparten entre instancias. Solución: **Redis Adapter**.

```bash
npm install @socket.io/redis-adapter redis
```

```typescript
// socketServer.ts — cuando haya múltiples instancias:
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();
await Promise.all([pubClient.connect(), subClient.connect()]);
io.adapter(createAdapter(pubClient, subClient));
```

También configurar `sticky sessions` en el Load Balancer para que el handshake inicial (HTTP → WS upgrade) llegue siempre al mismo servidor.
