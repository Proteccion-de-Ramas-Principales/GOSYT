# Guía Pipeline: Integración Continua (CI) con Github Actions

En un SaaS robusto (producción), **jamás despliegas a ciegas**. Antes de que tu código llegue a producción, Microsoft GitHub se encargará de ejecutar tests y analizar el código (*Linting*).

## 1. Archivo Base (Pipeline YML)
Crea esta estructura exacta de carpetas en la raíz de GOSYT: `.github/workflows/main.yml`.

```yml
name: GOSYT CI/CD Pipeline

on:
  push:
    branches: [ "main" ] # Se dispara solo al empujar a Main
  pull_request:
    branches: [ "main" ]

jobs:
  # TRABAJO 1: REVISAR CÓDIGO (Linting + TS)
  code-quality:
    runs-on: ubuntu-latest
    steps:
      - name: Clonar código
        uses: actions/checkout@v4
      
      - name: Instalar Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Instalar dependencias Frontend
        working-directory: ./frontend
        run: npm ci # 'ci' es install más estricto

      - name: TypeScript Compile Check (Frontend)
        working-directory: ./frontend
        run: npx tsc --noEmit
        
      - name: Instalar dependencias Backend
        working-directory: ./backend
        run: npm ci

      - name: TypeScript Compile Check (Backend)
        working-directory: ./backend
        run: npx tsc --noEmit

  # TRABAJO 2: TESTS UNITARIOS
  unit-testing:
    needs: code-quality # Solo corre si code-quality pasó
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Correr tests Frontend (Vitest)
        working-directory: ./frontend
        run: |
          npm ci
          npm run test --run
          
      - name: Correr tests Backend (Vitest o Jest)
        working-directory: ./backend
        run: |
          npm ci
          npm run test
```

## Mejores Prácticas
1. **Bloqueo por Ramas Práctico**: Configura en Github (Settings > Branches) que NADIE pueda hacer "Push" directo a `main`. Todo debe pasar por un *Pull Request* que deberá ser "En Verde" por estas `actions` antes del `Merge`.
2. **`npm ci` vs `npm install`**: En Pipelines SIEMPRE usa `npm ci`. Este comando lee el `package-lock.json` exacto y no muta ni sube versiones sin avisar. Es 100% determinístico.
3. **Caché (Avanzado)**: En un futuro, agrega el `actions/cache@v4` para cachear la carpeta `node_modules`. Bajarás el tiempo de análisis de Github de 3 minutos a 40 segundos, ¡ahorrando cuotas y dinero!.
