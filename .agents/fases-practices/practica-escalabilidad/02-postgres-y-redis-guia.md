# 02 — Escalabilidad: Estrés en PostgreSQL y Redis (WebSockets)

## A. El Estrés en PostgreSQL ("Too many clients")

### El Problema
Node.js es rapidísimo procesando peticiones, pero las bases de datos tienen un límite de **conexiones concurrentes** físicas que pueden mantener (por defecto en PostgreSQL son 100).
Si tienes 5 contenedores de Backend de GOSYT, cada uno queriendo abrir 40 conexiones, colapsarás la base de datos muy rápido.

### La Solución 1: PgBouncer (Pooling a Nivel Servidor)

En la Fase 9 (Producción), NUNCA conectes el Backend directamente a PostgreSQL.
Interpones una herramienta llamada **PgBouncer**.

```
Backend 1 ──┐
Backend 2 ──┼──> [PgBouncer] ──(solo 20 conexiones reales)──> [PostgreSQL]
Backend 3 ──┘
```

PgBouncer engaña a los Backends haciéndoles creer que cada uno tiene sus propias conexiones, pero por debajo hace "malabares" reciclando unas pocas conexiones reales hacia la base de datos de manera súper eficiente.

### La Solución 2: Réplicas de Lectura (Read Replicas)

El 80% de las consultas en GOSYT son `GET` (lecturas) y el 20% son `POST/PUT/PATCH` (escrituras).

1. **Master DB:** Solo recibe INSERT, UPDATE, DELETE.
2. **Replica DB (Copia Sincronizada):** Solo sirve para hacer los SELECT, reportes y dashboards de Fase 7.

```typescript
// TODO en Fase 9 avanzada: Sequelize Soporta Replicación Nativa
const sequelize = new Sequelize({
  replication: {
    read: [
      { host: 'gosyt-replica1.com', username: 'user', password: 'pwd' }
    ],
    write: { host: 'gosyt-master.com', username: 'user', password: 'pwd' }
  },
  pool: { max: 20, min: 0, acquire: 30000, idle: 10000 }
});
```
*GOSYT ya está usando queries de Sequelize, así que cambiar a réplicas en el futuro será automático: Sequelize enviará los GET a la replica y los POST a la master sin cambiar ni una línea de tus controllers.*

---

## B. Escalado Horizontal de WebSockets (Socket.io + Redis)

### El Problema
Socket.io guarda la lista de "quién está conectado a qué sala (Room)" en la **memoria RAM** del contenedor (servidor).
Supongamos que el Dueño cae en el Servidor 1, y el Técnico cae en el Servidor 2 (Load Balancer los separó).
Cuando el Técnico sube una evidencia, el Servidor 2 emite el evento solo a sus sockets. **El Dueño en el Servidor 1 jamás se entera.**

### La Solución: Redis Adapter

Redis es una base de datos en memoria ultrarrápida (Pub/Sub). Si conectas todos los servidores a Redis, cuando el Servidor 2 emita un evento, lo "grita" en Redis, y el Servidor 1 se lo reenvía al Dueño.

```bash
# Herramientas a instalar en el futuro:
npm install @socket.io/redis-adapter redis
```

### 📄 `backend/src/sockets/socketServer.ts` (Futuro TODO Fase 9)

```typescript
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
// ... el resto de tu código igual

export const initializeSocket = (httpServer: HTTPServer) => {
    io = new Server(httpServer, {
        cors: { origin: process.env.FRONTEND_URL, credentials: true }
    });

    // TODO: Si existe REDIS_URL, usar el Redis Adapter para escalar WebSockets
    if (process.env.REDIS_URL) {
        const pubClient = createClient({ url: process.env.REDIS_URL });
        const subClient = pubClient.duplicate();
        
        Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
            io.adapter(createAdapter(pubClient, subClient));
            console.log('✅ Socket.io escalado con Redis Adapter activo.');
        });
    }

    // Tu código de siempre de las Rooms no cambia en nada
    io.on('connection', (socket) => { ... });
};
```

---

## Beneficios Inmediatos de esta Práctica

1. **Escalabilidad de WS:** El Frontend y el WebSockets seguirán funcionando idéntico aunque pases de 1 a 20 servidores.
2. **Alta disponibilidad de BD:** PgBouncer previene caídas por picos de tráfico.
3. **Analytics (Fase 7) Seguro:** Generar reportes pesados de IA y KPIs en una Base de Datos Réplica asegura que los demás usuarios no sientan que el sistema se volvió lento.
