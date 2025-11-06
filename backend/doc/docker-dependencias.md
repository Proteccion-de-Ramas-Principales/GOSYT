# 🐳 Guía rápida: Manejo de dependencias en Docker (Desarrollo y Producción)

## 📘 Objetivo
Aprender cómo instalar, actualizar y mantener dependencias en proyectos con Docker, tanto en entornos **locales**, **de desarrollo (Docker dev)** y **de producción**.

---

## ⚙️ 1️⃣  Cuando trabajas en **local (sin Docker)**

Ejecuta los comandos normalmente desde tu terminal:

```bash
cd backend
npm install paquete-nuevo --save

🔹 Instala el paquete en tu entorno local.
🔹 Actualiza el archivo package.json.
🔹 Si luego trabajas con Docker, al reconstruir la imagen se instalarán automáticamente las nuevas dependencias.

Rebuild recomendado:

docker compose build backend
docker compose up


🐳 2️⃣ Cuando trabajas dentro de Docker (modo desarrollo)

Si estás desarrollando con Docker activo:

docker exec -it backend_dev npm install paquete-nuevo --save


📦 Esto:

Instala el paquete dentro del contenedor.

Actualiza el package.json local (porque el volumen está montado).

Los cambios persisten incluso fuera del contenedor.

💡 Tip: también puedes hacerlo en frontend_dev si es una dependencia del frontend.

🚀 3️⃣ En modo producción

En el Dockerfile se instalan las dependencias durante el build, por ejemplo:

COPY package*.json ./
RUN npm install --only=production
COPY . .


Para construir e iniciar el entorno de producción:

docker compose -f docker-compose.prod.yml up --build


Solo se instalarán los paquetes marcados en dependencies (no devDependencies).


🧹 4️⃣ Limpieza y reconstrucción completa

Si el entorno presenta errores o dependencias rotas:

docker compose down
docker system prune -f
docker compose build --no-cache
docker compose up


Esto:

Detiene y elimina contenedores.

Limpia imágenes y caché antiguos.

Reconstruye todo desde cero.


🧭 5️⃣ Resumen rápido
Escenario	Dónde ejecutar npm install	Qué ocurre	Cuándo reconstruir
💻 Local sin Docker	En tu PC	Instala localmente y actualiza package.json	Solo si pasarás a Docker
🐳 Docker desarrollo	Dentro del contenedor (docker exec)	Instala dentro del contenedor y actualiza package.json local	Ocasionalmente
🚀 Producción	En el build del Dockerfile	Instala según package.json	Siempre con --build
💡 Recomendación final

Mantén tu package.json sincronizado: nunca instales paquetes fuera del proyecto sin que se registren ahí.

Usa versiones fijas ("express": "4.18.2") para evitar errores en producción.

Si usas docker-compose.dev.yml, separa ese archivo del de producción para mayor control.

Autor: ✨ Equipo GOSYT
Archivo: docs/docker-dependencias.md
Última actualización: {{fecha}}