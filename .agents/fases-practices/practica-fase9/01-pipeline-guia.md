# 01 — DevOps: Automatización Total CI/CD (Fase 9)

## 🧠 El Concepto: ¿Por qué CI/CD?
Hasta ahora, si quieres meter código a GOSYT, tú haces `git push` de forma manual.
Con CI/CD (Continuous Integration / Continuous Deployment), vamos a construir un **Robot Inspector de Calidad**. Cada vez que hagas un PR a la rama `develop`, GitHub Actions va a encender un servidor virtual gratuito, correrá tu Backend, correrá tu Frontend, los obligará a comunicarse, y verificará si rompiste algo.
Si el Robot dice ❌, no te deja hacer merge.

---

## 🛠️ Esqueleto para la Práctica

### 1. El Pipeline de Pruebas (Continuous Integration)
Crea este archivo exactamente en: `.github/workflows/ci.yml` en la raíz de GOSYT.

```yaml
name: GOSYT CI - Test Suite

on:
  pull_request:
    branches: [ "develop", "main" ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    
    # TODO 1: Definiremos servicios (Docker dentro del robot!)
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_USER: gosyt
          POSTGRES_PASSWORD: password123
          POSTGRES_DB: gosyt_test_db
        ports:
          - 5432:5432
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379

    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js 20
      uses: actions/setup-node@v4
      with:
        node-version: 20
        cache: 'npm'
        cache-dependency-path: backend/package-lock.json
        
    - name: Instalar Backend
      working-directory: ./backend
      run: npm ci
      
    # TODO 2: Aquí correrás npm run test
    # - name: Run Unit y Travis Integration Tests
    #   working-directory: ./backend
    #   env:
    #     DATABASE_URL: postgres://gosyt:password123@localhost:5432/gosyt_test_db
    #     JWT_SECRET: super_secret_test_token
    #   run: npm run test

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - name: Use Node.js 20
      uses: actions/setup-node@v4
    # TODO 3: Instalar Frontend y correr Cypress (Component Tests)
```

### 2. El Pipeline de Despliegue (Continuous Deployment)
Crea `deploy.yml` en `.github/workflows/`

```yaml
name: GOSYT Deploy to Production

on:
  push:
    branches: [ "main" ] # Solo se despliega cuando main se actualiza

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    # TODO 1: Configurar Docker Buildx y loguearse a Docker Hub
    # Usando secrets.DOCKERHUB_USERNAME y secrets.DOCKERHUB_TOKEN
    
    # TODO 2: Construir backend y hacer PUSH a dockerhub
    # run: docker build -t gosyt/backend:latest ./backend && docker push gosyt/backend:latest
    
    # TODO 3: SSH a tu servidor (VPS/AWS)
    # y ejecutar: docker compose pull && docker compose up -d
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Por qué usamos `npm ci` en el pipeline de GitHub en lugar de `npm install`? (Pista: Tiene que ver con las versiones estrictas del `package-lock.json`).
2. En GitHub Actions los `.env` no se suben porque están en `.gitignore`. ¿De dónde saca el Robot de GitHub variables como `STRIPE_SECRET` para poder pasar las pruebas de pagos? (Busca qué es *GitHub Actions Secrets*).
