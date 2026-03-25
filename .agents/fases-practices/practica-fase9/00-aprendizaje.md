# 📚 Fase 9 — DevOps, Testing E2E y CI/CD: Cómo se Conecta Todo

## ¿Qué vamos a construir?

En esta fase convertimos GOSYT en una aplicación **profesional y confiable**:

| Feature | Descripción |
|---------|-------------|
| 🧪 Testing completo | Unit + Integración + E2E con Jest y Cypress |
| 🚀 GitHub Actions | Pipeline automatizado: tests + lint + build en cada PR |
| 🐳 Docker en producción | Imagen optimizada para deploy en servidor real |
| 📊 Cobertura de código | Reporte de qué porcentaje del código tiene tests |
| 🔍 Monitoreo | Logs centralizados y alertas de caídas |

---

## 🧱 Arquitectura: El Pipeline CI/CD

```
Developer hace push a feature/xxx
    ↓
GitHub Actions se activa automáticamente
    ↓
Job 1: Lint (ESLint en backend y frontend)  ← falla rápido si hay errores de código
    ↓
Job 2: Tests unitarios + integración (Jest)  ← corren en parallel
    ↓
Job 3: Build Docker (verifica que compila)
    ↓
Si todo pasa → PR puede hacer merge a main
    ↓
Push a main → Deploy automático al servidor
```

---

## 🛠️ Herramientas a Instalar

```bash
# Backend — Testing
cd backend
npm install --save-dev jest ts-jest @types/jest supertest @types/supertest
npm install --save-dev jest-mock-extended  # mocking avanzado

# Frontend — Testing
cd frontend
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
npm install --save-dev @testing-library/user-event

# Frontend — E2E
npm install --save-dev cypress
npx cypress open  # abre Cypress por primera vez y crea la estructura

# NO se instala nada para GitHub Actions — se configura en archivos .yml
```

---

## 📁 Archivos Nuevos que Crearás

```
GOSYT/
├── .github/
│   └── workflows/
│       ├── ci.yml              ← Pipeline principal (lint + tests + build)
│       └── deploy.yml          ← Deploy a producción (solo en main)
├── backend/
│   ├── jest.config.ts          ← Configuración de Jest
│   └── src/__tests__/
│       ├── unit/               ← Tests unitarios (sin BD real)
│       ├── integration/        ← Tests con BD de prueba
│       └── helpers/
│           ├── testDb.ts       ← Setup/teardown de BD de test
│           └── testTokens.ts   ← Generadores de JWT para tests
└── cypress/
    ├── cypress.config.ts       ← Configuración de Cypress
    ├── e2e/                    ← Tests E2E
    ├── fixtures/               ← Datos de prueba JSON
    └── support/
        └── commands.ts         ← Comandos personalizados: cy.login()
```

---

## 💡 Concepto Clave: ¿Qué testear en cada capa?

```
UNITARIO (sin BD, sin Express, sin Socket):
   → funciones puras: calculatePoints, buildContext, normalizeEmail
   → lógica de negocio aislada

INTEGRACIÓN (con Express + BD de TEST):
   → endpoints HTTP reales: POST /gosyt/ai/query
   → flujos completos de autenticación
   → que los middlewares bloquean correctamente

E2E (con browser real simulado):
   → el owner hace login → va a analytics → ve gráficos
   → el técnico completa una orden → ve puntos actualizados
   → un pago fallido no cambia el plan del usuario
```

---

## 🔑 Variables de Entorno para Tests

```env
# backend/.env.test
NODE_ENV=test
DB_TEST_URL=postgresql://gosyt_user:gosyt_pass@localhost:5432/gosyt_test
MONGODB_TEST_URI=mongodb://localhost:27017/gosyt_test
JWT_SECRET=test_secret_key_12345
OPENAI_API_KEY=sk-test-mock  # En tests se mockea, no se llama realmente
```

---

## ✅ Plan de Cobertura de Tests (Meta: 70% mínimo)

| Módulo | Unitarios | Integración | E2E |
|--------|-----------|-------------|-----|
| Auth (login, registro, JWT) | ✅ | ✅ | ✅ |
| Suscripciones (límites, webhook) | ✅ | ✅ | ❌ (Stripe se mockea) |
| Usuarios (CRUD, bulk upload) | ✅ | ✅ | ✅ |
| Órdenes de trabajo | ✅ | ✅ | ✅ |
| IA y Analytics | ✅ | ✅ | ✅ |
| Gamificación | ✅ | ✅ | ✅ |
| WebSockets | ❌ | ✅ | ✅ |

---

## 📖 Lecturas Recomendadas Antes de Implementar

1. **Jest con TypeScript** (solo "Getting Started" y "Mocking"): https://jestjs.io/docs/getting-started
2. **Supertest** (solo los primeros 2 ejemplos): https://github.com/ladjs/supertest#readme
3. **Cypress Best Practices** (solo "Selecting Elements"): https://docs.cypress.io/guides/references/best-practices
4. **GitHub Actions — quickstart**: https://docs.github.com/en/actions/quickstart
