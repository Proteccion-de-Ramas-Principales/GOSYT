# MVP-F11A — Guía de Implementación Backend

---

## Archivos a modificar

1. `backend/package.json` → instalar `helmet` y `express-rate-limit` *(previa aprobación)*.
2. `backend/src/sockets/socketServer.ts` → middleware JWT y validación de salas.
3. `backend/src/services/mongoDB/lead.service.ts` → emitir `client:verified` solo a `superadmin_global`.
4. `backend/src/server.ts` → activar `helmet`, configurar rate limiters y bajar `express.json({ limit: '1mb' })`.

---

## Paso 1: Instalar `helmet` y `express-rate-limit`

```bash
cd backend
pnpm add helmet express-rate-limit
```

---

## Paso 2: Autenticar Socket.io en `backend/src/sockets/socketServer.ts`

1. Importa `jwt` y `workOrderRepository`.
2. Antes de `io.on('connection', ...)`, añade el middleware `io.use`:

```ts
import jwt from 'jsonwebtoken';
import { workOrderRepository } from '../repositories/postgreSQL/workOrder.repository.pg';

io.use((socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) return next(new Error('Token requerido'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: number;
      role: string;
      companyId: number;
    };

    socket.data.user = decoded;
    return next();
  } catch {
    return next(new Error('Token inválido o expirado'));
  }
});
```

3. Dentro de `io.on('connection', (socket) => { ... })`:
   - Lee `const user = socket.data.user;`.
   - Une automáticamente al socket a:
     - `socket.join(\`company_\${user.companyId}\`);`
     - `socket.join(\`user-socket-\${user.id}\`);`
     - Si `user.role === 'superadmin'`, `socket.join('superadmin_global');`
   - En `socket.on('join:company', ...)`: **ignora** el parámetro del cliente (o verifica `Number(companyId) === Number(user.companyId)`); nunca unas a otra empresa.
   - En `socket.on('join:order', async (orderId: number) => { ... })`:
     ```ts
     const order = await workOrderRepository.findById(Number(orderId), Number(user.companyId));
     if (!order) return; // No existe o es de otra empresa
     if (user.role === 'tecnico') {
       const isAssigned =
         order.tecnicos?.some((t) => Number(t.id) === Number(user.id)) ||
         Number(order.liderId) === Number(user.id);
       if (!isAssigned) return;
     }
     socket.join(`order_${Number(orderId)}`);
     ```
   - En `socket.on('chat:typing', ...)`: fuerza `userId: user.id` desde `socket.data.user` y verifica `socket.rooms.has(\`order_\${data.orderId}\`)`.

---

## Paso 3: Acotar `client:verified` en `backend/src/services/mongoDB/lead.service.ts`

Cambia:
```ts
getIO().emit('client:verified', leadVeryfied);
```
Por:
```ts
getIO().to('superadmin_global').emit('client:verified', leadVeryfied);
```

---

## Paso 4: `helmet`, Rate Limit y JSON limit en `backend/src/server.ts`

1. Si el backend corre detrás de Nginx/Railway/reverse proxy, habilita `app.set('trust proxy', 1)` para que `express-rate-limit` lea la IP real.
2. Agrega `app.use(helmet());` justo después de crear `app` (antes de las rutas).
3. Define limitadores por grupo de rutas sensibles:
   ```ts
   import helmet from 'helmet';
   import rateLimit from 'express-rate-limit';

   const authLimiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 20,
     standardHeaders: true,
     legacyHeaders: false,
     message: { success: false, message: 'Demasiados intentos. Intenta en 15 minutos.' },
   });
   ```
   Aplica `authLimiter` a `/gosyt/login-users`, `/gosyt/refresh` y `/gosyt/leads` (en sus rutas o antes de montar `routerLead`).
4. Ajusta `app.use(express.json({ limit: '1mb' }));` y `app.use(express.urlencoded({ extended: true, limit: '1mb' }));` (dejando intacto `routerPayment` arriba porque `/payments/webhook` usa `express.raw`).
