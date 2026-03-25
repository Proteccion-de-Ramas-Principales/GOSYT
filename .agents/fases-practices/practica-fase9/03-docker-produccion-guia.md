# 03 — Docker para Producción (Fase 9)

## ¿Por qué el Docker de producción es diferente?

En desarrollo (`docker-compose.dev.yml`) usamos volúmenes para que el código cambie en vivo sin reiniciar, y usamos herramientas pesadas como `ts-node` y `nodemon`.

En **producción**:
1. No queremos código fuente TypeScript, solo JavaScript compilado.
2. No queremos dependencias de desarrollo (`devDependencies` como `jest` o `@types`).
3. La imagen debe ser lo más ligera y segura posible.

Usamos el patrón **Multi-stage Build**.

---

## 1️⃣ Backend: Dockerfile de Producción

### 📄 Crea el archivo: `backend/Dockerfile`

> **Nota:** Este archivo va DENTRO de la carpeta `backend/`.

```dockerfile
# ETAPA 1: Construcción (Build)
FROM node:18-alpine AS builder

WORKDIR /app

# Instalar dependencias (incluyendo devDependencies para poder compilar TS)
COPY package*.json ./
RUN npm ci

# Copiar el código fuente y compilar
COPY . .
RUN npm run build


# ETAPA 2: Producción (Imagen final ligera)
FROM node:18-alpine AS production

# Variables de entorno por defecto
ENV NODE_ENV=production

WORKDIR /app

# Solo instalo dependencias de producción (omite typescript, jest, etc)
COPY package*.json ./
RUN npm ci --only=production

# Copiar el código COMPILADO desde la etapa builder
COPY --from=builder /app/dist ./dist

# Usuario no-root por seguridad
USER node

# Exponer el puerto
EXPOSE 3000

# Levantar con node directo (no ts-node)
CMD ["node", "dist/index.js"]
```

---

## 2️⃣ Frontend: Dockerfile de Producción (con Nginx)

### 📄 Crea el archivo: `frontend/Dockerfile`

> **Nota:** Este archivo va DENTRO de la carpeta `frontend/`.

```dockerfile
# ETAPA 1: Construcción (Build de React/Vite)
FROM node:18-alpine AS builder

# Se necesitan las variables de Vite en tiempo de build
ARG VITE_API_URL
ARG VITE_STRIPE_PUBLIC_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_STRIPE_PUBLIC_KEY=$VITE_STRIPE_PUBLIC_KEY

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# Compila el proyecto React a HTML/JS estático
RUN npm run build


# ETAPA 2: Servidor Web (Nginx)
FROM nginx:alpine AS production

# Copiar los estáticos compilados desde la etapa builder al directorio de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración personalizada de Nginx para Single Page Applications (React Router)
# Si no haces esto, al recargar /dashboard dará error 404
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 📄 Crea la configuración de Nginx: `frontend/nginx.conf`

```nginx
server {
    listen 80;
    
    # Raíz donde Nginx sirve los archivos
    root /usr/share/nginx/html;
    index index.html;

    # Gzip para comprimir archivos y cargar más rápido
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    location / {
        # Si el archivo no existe, redirige a index.html (Vital para React Router)
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 3️⃣ Docker Compose para Producción

En producción en un VPS (ej. DigitalOcean, AWS EC2, Contabo), usarás este archivo.

### 📄 Crea el archivo: `docker-compose.prod.yml` (En la raíz del proyecto)

```yaml
version: '3.8'

services:
  # ── BASE DE DATOS MONGODB ──────────────────────
  mongo:
    image: mongo:6-jammy
    container_name: gosyt-mongo-prod
    restart: always
    volumes:
      - mongo_data_prod:/data/db
    networks:
      - gosyt_network

  # ── BASE DE DATOS POSTGRES ─────────────────────
  postgres:
    image: postgres:15-alpine
    container_name: gosyt-postgres-prod
    restart: always
    environment:
      POSTGRES_USER: ${DB_USER:-gosyt_user}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME:-gosyt_db}
    volumes:
      - postgres_data_prod:/var/lib/postgresql/data
    networks:
      - gosyt_network

  # ── BACKEND (API REST + SOCKETS) ────────────────
  backend:
    build: 
      context: ./backend
      dockerfile: Dockerfile
    container_name: gosyt-backend-prod
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}
      - MONGODB_URI=mongodb://mongo:27017/gosyt_chat
      - JWT_SECRET=${JWT_SECRET}
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      - STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
      # NUNCA hardcodear el FRONTEND_URL en el yml, leerlo del .env del servidor
      - FRONTEND_URL=${FRONTEND_URL}
      - CLOUDINARY_URL=${CLOUDINARY_URL}
    depends_on:
      - postgres
      - mongo
    networks:
      - gosyt_network

  # ── FRONTEND (Vite / React SPA) ─────────────────
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        # Se pasan las variables públicas en tiempo de compilación
        - VITE_API_URL=${VITE_API_URL}
        - VITE_STRIPE_PUBLIC_KEY=${VITE_STRIPE_PUBLIC_KEY}
    container_name: gosyt-frontend-prod
    restart: always
    ports:
      - "80:80"    # Se expone en el puerto estándar web (o usas un reverse proxy encima)
    depends_on:
      - backend
    networks:
      - gosyt_network

volumes:
  postgres_data_prod:
  mongo_data_prod:

networks:
  gosyt_network:
    driver: bridge
```

---

## 🚀 ¿Cómo se usa esto en tu Servidor (VPS)?

1. Entras a tu servidor por SSH.
2. Clonas tu repositorio: `git clone tu-repo.git`
3. Creas un archivo `.env` en el servidor con TODAS tus variables reales de producción.
4. Ejecutas:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

### La magia que ocurrirá:
- Backend instalará solo dependencias prod, compilará TS y levantará `node dist/index.js` pesado pocos MBs.
- Frontend compilará tu app React, tirará el código fuente, y la meterá en un servidor Nginx ultrarrápido y seguro.
- Todo correrá en background (`-d`), y si el servidor se reinicia, los contenedores arrancarán solos (`restart: always`).
