#Imagen base de Node
FROM node:20-alpine AS build

#Directorio de trabajo dentro del contenedor
WORKDIR /app

# copiar los archivos necesarios
COPY package*.json ./

#Instalar dependencias
RUN npm install

#copiar todo el codigo
COPY . .

#Compilar Typescript is usamos typesscriot
RUN npm run build

#2 estapa 2 : ejecutar el servidor compilado
FROM node:20-alpine AS production

WORKDIR /app

#copiar los archivos compilados desde la etapa anterior
COPY --from=build /app/dist ./dist
COPY package*.json ./

#Inatalar solo dpendencias necesarias para produccion
RUN npm install --omit=dev

#exponer el puerto
EXPOSE 4000

#comando para ejecutar el servidor
CMD [ "npm", "start"]
