#Imagen base de Node
FROM node:20-alpine AS build
# Instalar pnpm como herramienra global
RUN npm install -g pnpm

#Directorio de trabajo dentro del contenedor
WORKDIR /app

# copiar los archivos necesarios
COPY pnpm-workspace.yaml ./
COPY pnpm-lock.yaml ./
COPY backend/package*.json ./ 

#Instalar dependencias
RUN pnpm install --frozen-lockfile

#copiar todo el codigo
COPY . .

#Compilar Typescript is usamos typesscriot
RUN pnpm run build

#2 estapa 2 : ejecutar el servidor compilado
FROM node:20-alpine AS production

# Intalar pnpm como herramienta global
RUN npm install -g pnpm

WORKDIR /app

#copiar los archivos compilados desde la etapa anterior
COPY --from=build /app/dist ./dist
COPY package*.json ./


#Inatalar solo dpendencias necesarias para produccion
RUN pnpm install --prod --frozen-lockfile

#exponer el puerto 
EXPOSE 4000

#comando para ejecutar el servidor
CMD [ "pnpm", "start"]
