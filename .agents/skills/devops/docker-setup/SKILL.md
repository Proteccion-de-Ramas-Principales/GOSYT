---
name: docker-setup
description: Arquitectura Docker del proyecto GOSYT. Aplica esta skill al modificar docker-compose, Dockerfiles, o resolver problemas de contenedores.
---

# Docker Setup — GOSYT

## Contenedores del Proyecto

```
GOSYT (docker-compose.dev.yml)
├── backend_dev    → Node.js + ts-node (puerto 4000)
├── frontend_dev   → Vite React (puerto 5173)
├── postgres_db_dev   → PostgreSQL (puerto 5432)
└── mongo_db_dev      → MongoDB (puerto 27017)
```

## Comandos Frecuentes

```bash
# Levantar entorno completo de desarrollo
docker compose -f docker-compose.dev.yml up --build

# Ver logs del backend en tiempo real
docker logs -f backend_dev

# Ejecutar comando dentro del contenedor de PostgreSQL
docker exec -it postgres_db_dev psql -U gosyt_user -d gosyt_db

# Renombrar una columna en PostgreSQL (dentro del contenedor)
ALTER TABLE companies RENAME COLUMN "nameCompany" TO "companyName";

# Detener todos los contenedores sin borrar volúmenes
docker compose -f docker-compose.dev.yml down
```

## Reglas de Variables de Entorno

- Las variables de entorno se definen en `backend/.env`.
- NUNCA commitear el archivo `.env` al repositorio. Está en `.gitignore`.
- El archivo `docker-compose.dev.yml` pasa las variables mediante `env_file: ./backend/.env`.

## Healthchecks y Orden de Inicio

El backend DEBE esperar a que PostgreSQL y MongoDB estén listos antes de iniciar.
En `docker-compose.dev.yml`, el backend usa `depends_on` con condición `service_healthy` para garantizar esto.

## Persistencia de Datos

- Los datos de PostgreSQL se persisten en el volumen `postgres_data`.
- Los datos de MongoDB se persisten en el volumen `mongo_data`.
- **NUNCA** usar `docker compose down -v` a menos que quieras borrar todos los datos. Eso elimina los volúmenes.

## Hot Reload

El servicio `backend_dev` usa `nodemon` con `ts-node`. Cualquier cambio en los archivos `.ts` del backend reiniciará automáticamente el servidor.
