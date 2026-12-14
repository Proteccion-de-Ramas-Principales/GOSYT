# 🐳 Guía Rápida Docker – Proyecto GOSYT

## 📁 Estructura base
```
GOSYT/
│
├── backend/
│   ├── Dockerfile.dev
│   ├── Dockerfile
│   ├── src/
│   └── package.json
│
├── frontend/
│   ├── Dockerfile.dev
│   ├── Dockerfile
│   ├── src/
│   └── package.json
│
├── docker-compose.dev.yml
├── docker-compose.prod.yml
└── README.md
```

---

## 🧩 1️⃣ Desarrollo local

### 🔹 Levantar el entorno de desarrollo
```bash
docker compose -f docker-compose.dev.yml up --build
```

Esto levanta:
- **mongo_db_dev** → base de datos  
- **backend_dev** → modo desarrollo con `nodemon`  
- **frontend_dev** → modo desarrollo con `vite`

---

### 🔹 Ver contenedores activos
```bash
docker ps
```

### 🔹 Ver logs en tiempo real
```bash
docker logs -f backend_dev
docker logs -f frontend_dev
docker logs -f mongo_db_dev
```

### 🔹 Detener entorno (sin borrar nada)
```bash
docker compose -f docker-compose.dev.yml down
```

### 🔹 Limpiar completamente (contenedores, volúmenes y red)
```bash
docker compose -f docker-compose.dev.yml down --volumes --remove-orphans
```

---

## 🚀 2️⃣ Producción

### 🔹 Construir imágenes
```bash
docker compose -f docker-compose.prod.yml build
```

### 🔹 Levantar entorno
```bash
docker compose -f docker-compose.prod.yml up -d
```

### 🔹 Verificar contenedores
```bash
docker ps
```

### 🔹 Ver logs
```bash
docker logs -f backend_prod
docker logs -f frontend_prod
```

### 🔹 Apagar entorno
```bash
docker compose -f docker-compose.prod.yml down
```

---

## 🧹 3️⃣ Limpieza general

```bash
docker system prune -a --volumes
```

---

## 🧠 4️⃣ Tips útiles

- Si cambias dependencias o variables de entorno (.env):
  ```bash
  docker compose -f docker-compose.dev.yml up --build --force-recreate backend
  ```

- Entrar a contenedores:
  ```bash
  docker exec -it backend_dev bash
  docker exec -it frontend_dev sh
  ```

- Backend usa `nodemon`, frontend usa `Vite` (HMR).

---

## ✅ Resumen rápido

| Acción | Comando |
|--------|----------|
| Iniciar desarrollo | `docker compose -f docker-compose.dev.yml up --build` |
| Reconstruir Backend (Recargar .env) | `docker compose -f docker-compose.dev.yml up --build --force-recreate backend` |
| Ver logs backend | `docker logs -f backend_dev` |
| Ver logs frontend | `docker logs -f frontend_dev` |
| Apagar desarrollo | `docker compose -f docker-compose.dev.yml down` |
| Iniciar producción | `docker compose -f docker-compose.prod.yml up -d` |
| Apagar producción | `docker compose -f docker-compose.prod.yml down` |
| Limpiar todo | `docker system prune -a --volumes` |
