#Imagen base de Node
FROM node:24-alpine AS build

# Instalar pnpm como herramienra global
RUN npm install -g pnpm@12.30.1

#Directorio de trabajo dentro del contenedor
WORKDIR /app

# copiar los archivos necesarios
# Copiamos la configuración del workspace de la raíz
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
# Copiamos el package.json en la subcarpeta del backend 
COPY backend/package*.json ./backend/

#Instalar todas dependencias
RUN pnpm install --no-frozen-lockfile

#copiar todo el codigo del monorepo
COPY . .

# Compilamo el backend (los archivos van a parar a backend/dist)
RUN pnpm --filter backend run build

#2 estapa 2 : ejecutar el servidor compilado
FROM node:24-alpine AS production

# Intalar pnpm como herramienta global
RUN npm install -g pnpm

WORKDIR /app

#copiar los archivos compilados desde la etapa anterior
COPY --from=build /app/backend/dist ./backend/dist
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY backend/package*.json ./backend/


#Inatalar solo dpendencias necesarias para produccion
RUN pnpm install --prod --no-frozen-lockfile

# Nos movemos a la subcarpeta para arrancar la app
WORKDIR /app/backend
#exponer el puerto 
EXPOSE 4000
#comando para ejecutar el servidor
CMD [ "pnpm", "start"]
