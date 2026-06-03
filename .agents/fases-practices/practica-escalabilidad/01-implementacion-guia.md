# 01 — Backend: Tácticas de Escalabilidad y Concurrencia

**Fase 9 — Escalando GOSYT para 1 Millón de Usuarios**

Cuando termines el desarrollo y vayas a desplegar a Producción (VPS como DigitalOcean o AWS), necesitas construir estas 3 armaduras contra la Concurrencia.

---

### 1. PM2 Cluster Mode (Tener Varios Clon-Cerebros)
Node.js por diseño solo usa 1 núcleo de tu procesador. Si el servidor que pagas en AWS tiene 8 núcleos, Node.js solo usará 1 y desperdiciará los otros 7 (y se caerá si recibe muchas peticiones).

*La Solución:* Usar PM2 en Modo Cluster.

Crearemos un archivo `ecosystem.config.js` en tu carpeta `backend/`:
```javascript
module.exports = {
  apps: [
    {
      name: 'gosyt-backend',
      script: './dist/index.js',
      instances: 'max', // 💡 Levanta 1 app por CADA núcleo de CPU disponible
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000
      }
    }
  ]
};
```
*Efecto:* Si tienes 8 núcleos, si entrara una petición pesada que congela el Hilo Principal del Nucleo 1, PM2 le pasará las siguientes peticiones a los Núcleos 2, 3, 4, etc. **Tolerancia a fallos inmediata.**

---

### 2. Redis Adapter para Socket.io (Sincronía entre Clones)
Si tenemos 4 Clones de GOSYT corriendo, un cliente (Técnico A) puede estar conectado al Clon 1, y su Jefe al Clon 2. Si el Técnico crea una orden y el Clon 1 dice: `getIO().emit('new_order')`... ¡El Jefe en el Clon 2 nunca se entera!

*La Solución:* Redis. Todas las emisiones de Socket rebotarán a través del caché central de Redis.

```typescript
// En tu socketServer.ts
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

export async function initSockets(server: any) {
    // ...
    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    // ...
}
```

---

### 3. Evitar Carreras y Embotellamiento de Base de Datos
Un Embotellamiento pasa cuando demasiados técnicos consultan PostgreSQL. Una Carrera pasa cuando 2 jefes cancelan la misma orden al mismo segundo.

*La Solución 1:* Añadiremos `PgBouncer` a nuestro `docker-compose.prod.yml`.
```yaml
# docker-compose.prod.yml
services:
  pgbouncer:
    image: edoburu/pgbouncer:latest
    environment:
      - DATABASE_URL=postgres://user:pass@postgres_db/gosyt
      - POOL_MODE=transaction
      - MAX_CLIENT_CONN=2000 # GOSYT te dejará conectar 2000 técnicos a la vez
```

*La Solución 2:* En tu Servicio, enseñaremos a Sequelize a colocar candados lógicos.
```typescript
// WorkOrderService - Actualizar Estado
const transaction = await sequelize.transaction();
try {
   const orden = await WorkOrder.findByPk(id, { 
      transaction, 
      lock: transaction.LOCK.UPDATE // 💡 BLOQUEO! Nadie puede tocar esta fila
   });
   
   if(orden.estado === 'cancelada') throw new Error("Ya la cancelaron 1 ms atrás");
   orden.estado = 'aprobado';
   await orden.save({ transaction });

   await transaction.commit(); // 🔓 Libera el bloqueo
} catch (e) {
   await transaction.rollback();
}
```

---

## 📌 Conclusión
Esa imagen de Instagram no te estaba vendiendo humo. **Escalar un SaaS es un oficio aparte.**
Pero no te asustes, GOSYT está construido modularmente encima de TypeScript, PostgreSQL y Sequelize. Implementar esto en la **Fase 9** va a ser un paseo.

*Para el desarrollo en tu computadora de la Fase 6 actual, no necesitas preocuparte de nada de esto todavía.* ¡Sigamos primero construyendo funcionalidades!
