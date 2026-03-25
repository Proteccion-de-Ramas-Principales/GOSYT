# 01 — Pipeline CI/CD con GitHub Actions (Fase 9)

## Concepto

GitHub Actions ejecuta código automáticamente cuando haces `push` or `pull request`.
Es como tener un servidor que prueba tu código por ti antes de dejarlo entrar a `main`.

---

## Archivo Principal: `.github/workflows/ci.yml`

### 📄 `.github/workflows/ci.yml`

```yaml
# TODO: Nombre del pipeline
name: GOSYT CI Pipeline

# TODO: Definir cuándo se activa:
# on:
#   push:
#     branches: [main, 'feature/**']
#   pull_request:
#     branches: [main]

# TODO: Variables de entorno globales del pipeline
# env:
#   NODE_VERSION: '20'

jobs:
  # ── JOB 1: Lint ────────────────────────────────────────────────────
  lint:
    name: Lint Check
    runs-on: ubuntu-latest
    steps:
      # TODO: checkout del código (actions/checkout@v4)
      # TODO: setup node (actions/setup-node@v4 con node-version y cache: 'npm')
      # TODO: npm ci --prefix backend  (instala deps exactas del package-lock)
      # TODO: npm ci --prefix frontend
      # TODO: npm run lint --prefix backend
      # TODO: npm run lint --prefix frontend

  # ── JOB 2: Tests Backend ───────────────────────────────────────────
  test-backend:
    name: Backend Tests
    runs-on: ubuntu-latest
    needs: lint  # Solo corre si lint pasó

    # TODO: Servicios necesarios para tests de integración
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: gosyt_user
          POSTGRES_PASSWORD: gosyt_pass
          POSTGRES_DB: gosyt_test
        ports: ['5432:5432']
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
      
      mongo:
        image: mongo:7
        ports: ['27017:27017']

    steps:
      # TODO: checkout
      # TODO: setup node
      # TODO: npm ci --prefix backend
      # TODO: Crear .env.test con variables necesarias
      # TODO: npm test --prefix backend  (corre jest)
      # TODO: npm run test:coverage --prefix backend (genera reporte)
      # TODO: Subir reporte de cobertura (codecov/codecov-action@v4)

  # ── JOB 3: Build Docker ────────────────────────────────────────────
  build:
    name: Docker Build Check
    runs-on: ubuntu-latest
    needs: [lint, test-backend]
    steps:
      # TODO: checkout
      # TODO: Set up Docker Buildx (docker/setup-buildx-action@v3)
      # TODO: Build imagen backend (solo build, no push en CI)
      #   docker build -f backend/Dockerfile ./backend
      # TODO: Build imagen frontend
      #   docker build -f frontend/Dockerfile ./frontend
```

---

## Dockerfile de Producción (Backend)

### 📄 `backend/Dockerfile` (producción, diferente al Dockerfile.dev)

```dockerfile
# TODO: Stage 1 — Build
# Usar node:20-alpine como base (imagen pequeña)
# Copiar package.json y package-lock.json
# Ejecutar npm ci --only=production
# Copiar src/
# Ejecutar npm run build (compila TypeScript a JavaScript en /dist)

# TODO: Stage 2 — Runtime
# Nueva imagen limpia node:20-alpine
# Copiar los node_modules y el /dist del Stage 1
# Exponer puerto 4000
# CMD ["node", "dist/index.js"]

# Por qué multi-stage: la imagen final no tiene TypeScript ni devDependencies
# Resultado: imagen ~150MB en lugar de ~600MB
```

---

## Pipeline de Deploy: `.github/workflows/deploy.yml`

### 📄 `.github/workflows/deploy.yml`

```yaml
# TODO: Solo se activa cuando hay push a main Y el CI pasó
# name: Deploy to Production
# on:
#   push:
#     branches: [main]

# TODO: Job deploy:
# 1. Checkout
# 2. Login a Docker Hub (usar secrets.DOCKERHUB_USERNAME y DOCKERHUB_TOKEN)
# 3. Build y push de imagen backend: tu-usuario/gosyt-backend:latest
# 4. Build y push de imagen frontend: tu-usuario/gosyt-frontend:latest
# 5. SSH al servidor (appleboy/ssh-action@master) y ejecutar:
#    docker pull tu-usuario/gosyt-backend:latest
#    docker-compose -f docker-compose.prod.yml up -d
```

---

## Configuración de Secrets en GitHub

Los secrets son variables privadas que GitHub Actions puede usar sin exponerlas:

```
Repositorio → Settings → Secrets and variables → Actions → New repository secret

Secrets necesarios:
  DOCKERHUB_USERNAME     → tu usuario de Docker Hub
  DOCKERHUB_TOKEN        → token generado en hub.docker.com/settings/security
  PROD_SERVER_HOST       → IP del servidor de producción
  PROD_SERVER_USER       → usuario SSH del servidor
  PROD_SERVER_KEY        → clave privada SSH (id_rsa)
```

---

## Tests del Pipeline

> El pipeline en sí no tiene tests unitarios, pero verificamos que funciona:

### 📄 Verificación Manual (checklist)

```
- [ ] Hacer push a una rama feature/test-ci
- [ ] Verificar en GitHub → Actions que el pipeline aparece corriendo
- [ ] Verificar que el Job 'lint' pasa en verde
- [ ] Verificar que el Job 'test-backend' pasa con los tests
- [ ] Verificar que 'build' compila las imágenes correctamente
- [ ] Introducir un error de lint → verificar que el pipeline falla
- [ ] Hacer merge a main → verificar que deploy se activa
```

---

## Checklist de Implementación

- [ ] Crear `.github/workflows/ci.yml`
- [ ] Crear `.github/workflows/deploy.yml`
- [ ] Crear `backend/Dockerfile` de producción (multi-stage)
- [ ] Crear `frontend/Dockerfile` de producción
- [ ] Crear `docker-compose.prod.yml` (sin bind mounts, con imágenes de Docker Hub)
- [ ] Agregar script `"lint": "eslint src/**/*.ts"` en `backend/package.json`
- [ ] Configurar secrets en el repositorio de GitHub
- [ ] Verificar el pipeline manualmente con un push de prueba
