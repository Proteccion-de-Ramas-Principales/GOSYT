    # Etapa 1 construir la app
    FROM node:18 AS build
    WORKDIR /app
    COPY package*.json ./
    RUN npm install
    COPY . .
    RUN npm run build

    #Etapa 2: servir la app con Nginx
    FROM nginx:alpine
    COPY --from=build /app/dist /usr/share/nginx/html
    COPY nginx/default.conf /etc/nginx/conf.d/default.conf

    EXPOSE 80
    CMD [ "nginx", "-g", "daemon off;" ]