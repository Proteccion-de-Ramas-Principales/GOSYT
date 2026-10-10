# Etapa 1 construir la app
FROM node:24-alpine AS build
# Instalar pnpm como herramienta global (fijado a la versión del repo: packageManager pnpm@12.5.1)
RUN npm install -g pnpm@12.5.1

WORKDIR /app

# Inyectar argumentos de compilación para Vite
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY frontend/package*.json ./frontend/
COPY backend/package*.json ./backend/

RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm install --no-frozen-lockfile
COPY . .

WORKDIR /app/frontend
RUN pnpm build
#Etapa 2: servir la app con Nginx
FROM nginx:alpine
# Copiamos desde frontend/dist
COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD [ "nginx", "-g", "daemon off;" ]