# Etapa 1 construir la app
FROM node:20-alpine AS build

# Intalar pnpm como herramienta global
RUN npm install -g pnpm

WORKDIR /app
COPY pnpm-workspace.yaml ./
COPY pnpm-lock.yaml ./
COPY frontend/package*.json ./ 


RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

#Etapa 2: servir la app con Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD [ "nginx", "-g", "daemon off;" ]