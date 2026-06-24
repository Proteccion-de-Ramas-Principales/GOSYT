# Etapa 1 construir la app
FROM node:20-alpine AS build
# Intalar pnpm como herramienta global
RUN npm install -g pnpm
WORKDIR /app


COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY frontend/package*.json ./frontend/


RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter frontend run build

#Etapa 2: servir la app con Nginx
FROM nginx:alpine
# Copiamos desde frontend/dist
COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD [ "nginx", "-g", "daemon off;" ]