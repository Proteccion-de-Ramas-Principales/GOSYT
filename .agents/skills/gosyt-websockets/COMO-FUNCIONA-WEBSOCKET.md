# Cómo Funciona WebSocket en GOSYT — Guía Visual Completa

---

## 0. Cómo Leer los Mensajes en DevTools → Network → WS → Messages

Cuando abres la pestaña **Messages** de la conexión WebSocket en Chrome, ves algo como esto:

```
↑  1 2                               ← tú envías al servidor
↓  1 2                               ← el servidor te responde
↑  1 3                               ← tú envías
↓  42["employee:updated",{"id":18…}] ← el servidor empuja un evento  ✅
```

**El color te dice la dirección:**
- 🟩 Fondo verde / `↓` = mensaje que llega **del servidor al navegador**
- ⬜ Sin color / `↑` = mensaje que el **navegador envió al servidor**

---

### ¿Qué significan esos números? (Protocolo Socket.io)

Socket.io tiene su propio protocolo encima de WebSocket. El primer número (o par de números) indica el **tipo de frame**:

| Código | Nombre | ¿Cuándo aparece? |
|---|---|---|
| `0` | OPEN | Conexión establecida (primer mensaje) |
| `2` | PING | El servidor pregunta "¿sigues ahí?" (heartbeat) |
| `3` | PONG | El navegador responde "sigo aquí" |
| `40` | Connect namespace | Socket.io confirmó la conexión al namespace `/` |
| `41` | Disconnect | Desconexión limpia |
| `42` | **Event** | ← **El más importante.** Es un evento con datos |
| `43` | Ack | Confirmación de recepción (si se usó callback) |

---

### Desglose del mensaje más importante: `42[...]`

```
42["employee:updated", {"id": 18, "firstName": "yeimy", ...}]
│  │  └── 2. Payload: array JSON [nombreEvento, datos]
│  └───── 1. Es un "Event" de Socket.io
└──────── 0. Es un "Message" del protocolo Engine.io
```

En código, ese `42[...]` es exactamente lo que tú escribiste en el backend:
```typescript
getIO().to(room).emit('employee:updated', updatedUser);
//                     └── nombre           └── datos
//                         va aquí              van aquí
//  42["employee:updated",       {id:18, firstName:"yeimy"...}]
```

Y en el frontend, tu `useSocket.ts` lo recibe así:
```typescript
socket.on('employee:updated', (updatedEmployee) => {
//         └── mismo nombre        └── mismos datos
    onEmployeeUpdated(updatedEmployee);
});
```

---

### Los pings/pongs cortos (`2` y `3`) — no son errores

```
↑ 3    ← navegador responde PONG
↓ 2    ← servidor envía PING  (cada ~25 segundos)
↑ 3
↓ 2
```
Esto es el **heartbeat** — Socket.io verifica que la conexión siga viva.
Si el servidor deja de recibir PONGs, cierra el socket y el cliente reconecta automáticamente.

---

### Cómo distinguir rápido si WebSocket está funcionando

| Lo que ves en DevTools | Significado |
|---|---|
| Conexión aparece en la lista WS | ✅ Handshake exitoso |
| Ves `40` al inicio | ✅ Socket.io conectado al namespace |
| Ves `42["join:company", 42]` subiendo (↑) | ✅ Frontend se unió a su sala |
| Ves `42["employee:updated", {...}]` bajando (↓) | ✅ Evento en tiempo real funcionando |
| Solo ves `2` y `3` repetidos | ⏳ Conectado pero sin eventos (normal si nadie actualiza) |
| La conexión no aparece | ❌ CORS o URL incorrecta |



---

## 1. La Diferencia Fundamental: HTTP vs WebSocket

### HTTP (lo que ya conoces)
```
FRONTEND                    BACKEND
   │                           │
   │──── GET /users ──────────▶│
   │                           │ (busca en BD)
   │◀─── respuesta ────────────│
   │                           │
   X   (conexión cerrada)      X
```
**El servidor NUNCA puede hablar primero. Solo responde cuando el cliente pregunta.**

### WebSocket (lo nuevo)
```
FRONTEND                    BACKEND
   │                           │
   │══ handshake WebSocket ════▶│  ← Solo ocurre UNA VEZ al conectar
   │◀══════════════════════════│  ← Conexión ABIERTA permanentemente
   │                           │
   │                           │  ← Técnico actualiza su foto
   │◀══ "employee:updated" ════│  ← Servidor empuja el evento SIN que nadie lo pida
   │                           │
   │                           │  ← Otro técnico actualiza su nombre
   │◀══ "employee:updated" ════│  ← Mismo canal, otro payload
```
**La conexión queda abierta. El servidor puede hablar primero cuando quiera.**

---

## 2. Cómo se Inicializa el Servidor WebSocket (Backend)

### Antes (solo HTTP)
```typescript
// server.ts — ANTES
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor en puerto ${PORT}`);
});
```

### Después (HTTP + WebSocket en el mismo puerto)
```typescript
// server.ts — DESPUÉS
import http from 'http';
import { initSocketServer } from './sockets/socketServer';

const app = express();                      // 1. App Express (HTTP)
const httpServer = http.createServer(app);  // 2. Servidor HTTP que envuelve Express
initSocketServer(httpServer);               // 3. Socket.io se "engancha" al mismo servidor

httpServer.listen(4000, () => {
    // Ahora el puerto 4000 habla TANTO HTTP como WebSocket
    // HTTP:  http://localhost:4000/gosyt/users
    // WS:    ws://localhost:4000
});
```

**¿Por qué `http.createServer`?**
Socket.io necesita un servidor HTTP para hacer el "upgrade" de protocolo
(HTTP → WebSocket). Express solo no sabe hacer eso.

---

## 3. El Archivo `socketServer.ts` — El Portero

```typescript
// sockets/socketServer.ts
import { Server as SocketIOServer, Socket } from 'socket.io';

let io: SocketIOServer; // ← instancia global (singleton)

export const initSocketServer = (httpServer) => {
    io = new SocketIOServer(httpServer, {
        cors: { origin: ['http://localhost:5173'], credentials: true }
    });

    io.on('connection', (socket: Socket) => {
        // Cada vez que un navegador se conecta, se ejecuta esto
        console.log('Cliente conectado:', socket.id); // ej: "abc123xyz"

        // El cliente dice a qué empresa pertenece
        socket.on('join:company', (companyId: number) => {
            socket.join(`company_${companyId}`); // entra a la "sala" 42
            // Ahora este socket está en el grupo "company_42"
        });

        socket.on('disconnect', () => {
            console.log('Cliente desconectado:', socket.id);
        });
    });

    return io;
};

// Esta función la usan los SERVICIOS para emitir eventos
export const getIO = () => {
    if (!io) throw new Error('Socket no inicializado');
    return io;
};
```

**El concepto de "rooms" (salas):**
```
io.sockets
├── "company_1"  → [socket_owner_empresa1, socket_jefe_empresa1]
├── "company_2"  → [socket_owner_empresa2]
└── "company_42" → [socket_owner_empresa42, socket_jefe_empresa42]
```
Cuando emites a `"company_42"`, solo lo reciben los sockets de ESA sala.
Las demás empresas no ven nada.

---

## 4. Dónde y Cuándo se Emite el Evento (Backend)

```typescript
// services/user.services.postg.ts
import { getIO } from '../sockets/socketServer';

async updateEmployee(id, data, file, currentUser) {

    // 1. Primero actualiza en la base de datos (lo de siempre)
    const updatedUser = await UserRepositoryPg.updateUser(id, data);

    // 2. DESPUÉS de guardar en BD, emite el evento WebSocket
    try {
        const room = `company_${updatedUser.companyId}`; // ej: "company_42"
        getIO()
            .to(room)                          // "a todos en esta sala"
            .emit('employee:updated', updatedUser); // "este evento, con estos datos"

        // Resultado: todos los sockets en "company_42" reciben el evento
    } catch {
        // Si el socket no está disponible, el HTTP response igual funciona
        console.warn('WebSocket no disponible');
    }

    // 3. El HTTP response sigue igual que antes
    return responseBuilder("Usuario actualizado", updatedUser);
}
```

**Flujo de capas:**
```
HTTP Request
  └─▶ Controller (user.controller.ts)
        └─▶ Service (user.services.postg.ts)
              ├─▶ Repository → guardar en BD
              └─▶ getIO().to(room).emit(...)  ← aquí vive el emit
```

---

## 5. El Hook `useSocket.ts` — Conexión desde React

```typescript
// hooks/useSocket.ts
import { io, Socket } from 'socket.io-client';
import { useEffect, useRef } from 'react';

export function useSocket({ companyId, onEmployeeUpdated }) {

    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (!companyId) return; // Sin empresa → sin conexión

        // PASO 1: Conectar al servidor WebSocket
        const socket = io('http://localhost:4000', {
            withCredentials: true,
            reconnection: true, // reconecta si se cae la red
        });
        socketRef.current = socket;

        // PASO 2: Cuando la conexión se establece, unirse a la sala
        socket.on('connect', () => {
            socket.emit('join:company', companyId);
            // El backend ejecuta: socket.join("company_42")
        });

        // PASO 3: Escuchar el evento que emite el backend
        socket.on('employee:updated', (updatedEmployee) => {
            onEmployeeUpdated(updatedEmployee); // actualiza el estado de React
        });

        // PASO 4: Cleanup — cuando el componente se desmonta (logout, etc.)
        return () => {
            socket.disconnect(); // cerrar la conexión, no dejar "zombis"
        };

    }, [companyId]); // Re-ejecuta si cambia la empresa
}
```

---

## 6. Cómo se Usa en el Contexto de Auth

```typescript
// contexts/AuthContexts.tsx
import { useSocket } from '@/hooks/useSocket';
import { useCallback } from 'react';

export const AuthProvider = ({ children }) => {
    const [employees, setEmployees] = useState([]);

    // Callback estable (useCallback evita que se recree en cada render)
    const handleEmployeeUpdated = useCallback((updatedEmployee) => {
        setEmployees(prev =>
            prev.map(emp =>
                emp.id === updatedEmployee.id
                    ? { ...emp, ...updatedEmployee } // reemplaza el empleado actualizado
                    : emp                            // los demás sin cambios
            )
        );
    }, []);

    // Solo owner/jefe necesitan escuchar cambios de empleados
    const isOwnerOrJefe = user?.role === 'owner' || user?.role === 'jefe';

    useSocket({
        companyId: isOwnerOrJefe ? company?.id : null, // null = no conectar
        onEmployeeUpdated: handleEmployeeUpdated,
    });

    // ... resto del contexto
};
```

---

## 7. El Flujo Completo de Punta a Punta

```
┌─────────────────────────────────────────────────────────┐
│                    NAVEGADOR TÉCNICO                    │
│  1. Cambia su foto y hace click en "Guardar"            │
│  2. fetch PATCH http://localhost:4000/gosyt/users/15    │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP Request
                           ▼
┌─────────────────────────────────────────────────────────┐
│                        BACKEND                          │
│  3. Controller recibe la request                        │
│  4. Service valida datos, encripta password si viene    │
│  5. Repository actualiza el usuario en PostgreSQL       │
│  6. Service obtiene el usuario actualizado              │
│  7. getIO().to("company_42").emit("employee:updated", u)│
│  8. responseBuilder("actualizado", user) → HTTP 200     │
└────────┬──────────────────────────────┬─────────────────┘
         │ HTTP Response                │ WebSocket emit
         │ (al técnico)                 │ (a la sala company_42)
         ▼                              ▼
┌─────────────────┐          ┌──────────────────────────────┐
│ NAVEGADOR       │          │ NAVEGADOR OWNER / JEFE       │
│ TÉCNICO         │          │                              │
│ ✅ "Guardado"   │          │ useSocket escucha el evento  │
│                 │          │ → handleEmployeeUpdated()    │
│                 │          │ → setEmployees(prev.map(...))│
│                 │          │ → React re-renderiza         │
│                 │          │ → La tarjeta del técnico     │
│                 │          │   muestra la nueva foto 🖼️  │
└─────────────────┘          └──────────────────────────────┘
```

---

## 8. Cómo Verificar que Funciona (DevTools)

1. Abre Chrome DevTools → pestaña **Network**
2. Filtra por **WS** (WebSocket)
3. Recarga la app con sesión de owner activa
4. Debe aparecer una conexión a `ws://localhost:4000/socket.io/?...`
5. Haz click en esa conexión → pestaña **Messages**
6. Cuando un técnico actualice su perfil, debes ver:

```
↑ 42  {"type":2,"data":["join:company",42]}    ← frontend se une
↓ 42  {"type":2,"data":["employee:updated",{…}]} ← backend empuja el evento
```

---

## 9. Preguntas de Examen

1. **¿Por qué usamos `http.createServer(app)` en lugar de `app.listen()`?**
   *(Pista: ¿qué necesita Socket.io que Express solo no puede hacer?)*

2. **¿Qué pasaría si NO llamamos `socket.join("company_42")` en el backend?**
   *(Pista: piensa en a quién le llega el `emit`)*

3. **¿Por qué el emit está en el SERVICE y no en el CONTROLLER?**
   *(Pista: piensa en separación de capas y responsabilidades)*

4. **¿Qué hace exactamente el `return () => socket.disconnect()` en el useEffect?**
   *(Pista: ¿qué pasa si el usuario hace logout y no desconectamos?)*

5. **¿Por qué el técnico mismo NO necesita suscribirse al WebSocket para ver sus cambios?**
   *(Pista: repasa `useEmployeeForm.ts` y cómo actualiza el contexto localmente)*
