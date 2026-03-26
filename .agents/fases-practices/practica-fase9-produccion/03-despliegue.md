# Guía Producción: Docker + Redis + PostgreSQL con Coolify

Coolify es un "Vercel + Heroku de Open Source". Lo instalas en un Servidor Privado (VPS de Contabo, $6 USD/mes con 4GB de RAM) y conectas allí tus repos. Pero para que Coolify levante tu código con profesionalismo escalar, GOSYT debe estar "Dockerizado".

## 1. Dockerfile del Node.js (Backend Multi-stage)
Ubicación: `./backend/Dockerfile.prod`

```dockerfile
# ETAPA 1: Construcción (TypeScript a JavaScript)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ETAPA 2: Producción (Solo dependencias pro)
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist

# Variables y Exposición
ENV NODE_ENV=production
EXPOSE 3000

# Usar node en vez de npm run para levantar evita bloqueos de procesos
CMD ["node", "dist/app.js"]
```

## 2. Dockerfile del Frontend (React + Nginx Reverso)
Ubicación: `./frontend/Dockerfile.prod`

```dockerfile
# ETAPA 1: Compilación de Vite
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# En Producción DEBES inyectar las Variables de entorno
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# ETAPA 2: Servir los estáticos en NGINX
FROM nginx:alpine
# Copiamos la build de dist a la carpeta web predeterminada de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuramos React Router (Single Page Application Fallback)
RUN echo "server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files \$uri \$uri/ /index.html; \
    } \
}" > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 3. Coolify (La Herramienta Devops)
Una vez compras un Servidor VPS ubuntu e instalas Coolify. Coolify conectará la integración continua (Github).
* Despliegas el recurso Backend dándole el Dockerfile.prod.
* Despliegas el Recurso Frontend...
* Y **muy importante**: Coolify ofrece "One-Click Databases". En Coolify vas a Iniciar un Servicio de **Postgres (Version 16)** y **Redis**.
* Automáticamente, Coolify generará las strings privadas (e.j. `postgres://admin:pass@db-interno:5432/gosyt`).

### Redis para Socket.io (Concurrencia Escala V2)
Cuando GOSYT reciba muchísimos técnicos usando el chat a la vez, el VPS usará 4 "Hilos" separados. Node.js no sabe comunicar Hilos diferentes. 
Para resolverlo, tu código de socket debe instalar `@socket.io/redis-adapter` en Node.

```typescript
import { createClient } from "redis";
import { createAdapter } from "@socket.io/redis-adapter";
import { Server } from "socket.io";

const io = new Server(httpServer, { cors: { /* ... */ }});

// Las conexiones de Redis se usarán como Puente
const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
  io.adapter(createAdapter(pubClient, subClient));
});
```
*Si tienes ésto, el sistema escalará infinitamente.*
