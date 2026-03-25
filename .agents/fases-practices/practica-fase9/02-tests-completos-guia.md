# 02, 03 y 04 — Tests Unitarios, Integración y E2E: DevOps (Fase 9)

> Esta guía unifica la configuración completa de testing para TODO el proyecto GOSYT.
> Es la guía maestra de testing. Referencia este archivo desde cualquier fase.

---

## 02 — Configuración de Jest (Tests Unitarios e Integración)

### 📄 `backend/jest.config.ts`

```typescript
import type { Config } from 'jest';

const config: Config = {
    // TODO: preset ts-jest para TypeScript
    preset: 'ts-jest',
    testEnvironment: 'node',

    // TODO: Patrón de archivos de test
    testMatch: ['**/__tests__/**/*.test.ts'],

    // TODO: Cobertura: qué archivos analizar
    collectCoverageFrom: [
        'src/**/*.ts',
        '!src/index.ts',              // excluir el entry point
        '!src/**/*.d.ts',
        '!src/seeds/**',              // excluir seeds
    ],

    // TODO: Umbral mínimo de cobertura (el pipeline falla si no se cumple)
    coverageThreshold: {
        global: {
            lines: 70,
            functions: 70,
            branches: 60,
        },
    },

    // TODO: Setup global (BD de test, variables de entorno)
    globalSetup: './src/__tests__/helpers/globalSetup.ts',
    globalTeardown: './src/__tests__/helpers/globalTeardown.ts',
};

export default config;
```

---

### 📄 `backend/src/__tests__/helpers/globalSetup.ts`

```typescript
// TODO: Este archivo corre UNA SOLA VEZ antes de todos los tests
// 1. Conectar a la BD de test (process.env.DB_TEST_URL)
// 2. Ejecutar sync({ force: true }) para limpiar y recrear tablas
// 3. Ejecutar seeds de datos de prueba (planes, usuarios, empresa de test)
export default async () => {
    // await sequelize.sync({ force: true });
    // await seedTestData();
};
```

### 📄 `backend/src/__tests__/helpers/globalTeardown.ts`

```typescript
// TODO: Corre UNA SOLA VEZ después de todos los tests
// 1. Cerrar conexiones de BD
// 2. Limpiar datos creados durante los tests
export default async () => {
    // await sequelize.close();
};
```

### 📄 `backend/src/__tests__/helpers/testTokens.ts`

```typescript
import jwt from 'jsonwebtoken';

// TODO: Funciones helper para generar tokens JWT de prueba
// export const generateOwnerToken = (companyId = 1) => jwt.sign({ id: 1, role: 'owner', companyId }, 'test_secret');
// export const generateTechnicianToken = (companyId = 1) => jwt.sign({ id: 2, role: 'tecnico', companyId }, 'test_secret');
// export const generateExpiredToken = () => jwt.sign({ id: 1 }, 'test_secret', { expiresIn: -1 });
```

---

## 03 — Tests de Integración Clave (Los Más Importantes)

### 📄 `backend/src/__tests__/integration/auth.routes.test.ts`

```typescript
// TODO: Cubrir el flujo completo de autenticación
// Test 1 — POST /gosyt/register-owner crea empresa + owner + suscripción DEMO
// Test 2 — POST /gosyt/login retorna token JWT válido con email/password correctos
// Test 3 — POST /gosyt/login con password incorrecto → 401
// Test 4 — GET /gosyt/me con token válido → retorna datos del usuario
// Test 5 — GET /gosyt/me con token expirado → 401
// Test 6 — GET /gosyt/users/company/:id con suscripción expirada → 403 (checkSubscription)
```

### 📄 `backend/src/__tests__/integration/subscription.routes.test.ts`

```typescript
// TODO: Cubrir el flujo de pagos y suscripciones
// Test 1 — POST /payment/create-checkout → retorna URL de Stripe (mockeado)
// Test 2 — POST /payment/webhook con evento válido → actualiza suscripción en BD
// Test 3 — POST /payment/webhook con firma inválida → 400
// Test 4 — Empresa en DEMO intenta acceder a ruta protegida → 200 (DEMO permite acceso)
// Test 5 — Empresa con suscripción expirada → 403
```

### 📄 `backend/src/__tests__/integration/bulkUpload.routes.test.ts`

```typescript
// TODO: Cubrir el flujo de carga masiva
// Test 1 — POST /users/bulk-upload con archivo Excel válido → 200 con usuarios creados
// Test 2 — POST /users/bulk-upload sin archivo → 400
// Test 3 — POST /users/bulk-upload cuando empresa alcanzó el límite → 400 con mensaje de plan
// Test 4 — POST /users/bulk-upload con emails duplicados → crea solo los nuevos
// Test 5 — POST /users/bulk-upload como técnico (sin rol owner/jefe) → 403
```

---

## 04 — Tests E2E Completos con Cypress

### 📄 `cypress/support/commands.ts`

```typescript
// TODO: Comando personalizado cy.login() para reutilizar en todos los tests
declare global {
    namespace Cypress {
        interface Chainable {
            login(email: string, password: string): Chainable<void>;
        }
    }
}

// TODO: Implementación:
// Cypress.Commands.add('login', (email, password) => {
//     cy.request('POST', '/gosyt/login', { email, password })
//         .then(({ body }) => {
//             localStorage.setItem('token', body.data.token);
//             localStorage.setItem('user', JSON.stringify(body.data.user));
//         });
// });
```

### 📄 `cypress/e2e/auth-flow.cy.ts`

```typescript
// TODO: Flujo completo de autenticación
// Test 1 — Usuario puede registrar empresa nueva → llega a dashboard
// Test 2 — Login con credenciales incorrectas → muestra error
// Test 3 — Usuario con suscripción expirada → redirigido a pantalla de upgrade
// Test 4 — Técnico no puede ver la sección de Analytics (solo owner/jefe)
// Test 5 — Logout limpia localStorage y redirige a login
```

### 📄 `cypress/e2e/orders-flow.cy.ts`

```typescript
// TODO: Flujo completo de órdenes de trabajo
// Test 1 — Owner puede crear una orden y asignarla a un técnico
// Test 2 — Técnico ve la orden asignada en su lista
// Test 3 — Técnico cambia estado a 'en progreso' → owner lo ve en tiempo real
// Test 4 — Técnico completa la orden → se actualizan sus puntos (gamificación)
// Test 5 — Orden completada aparece en el historial de la empresa
```

---

## Estructura Final de Tests por Módulo

```
backend/src/__tests__/
├── unit/
│   ├── ai.service.test.ts          ← Fase 7
│   ├── analytics.service.test.ts   ← Fase 7
│   ├── gamification.service.test.ts ← Fase 8
│   ├── bulkUpload.service.test.ts   ← Fase 5
│   └── utils/
│       └── normalizeEmail.test.ts
├── integration/
│   ├── auth.routes.test.ts          ← Fase 2
│   ├── subscription.routes.test.ts  ← Fase 4
│   ├── bulkUpload.routes.test.ts    ← Fase 5
│   ├── ai.routes.test.ts            ← Fase 7
│   ├── analytics.routes.test.ts     ← Fase 7
│   └── gamification.routes.test.ts  ← Fase 8
└── helpers/
    ├── globalSetup.ts
    ├── globalTeardown.ts
    └── testTokens.ts

cypress/e2e/
├── auth-flow.cy.ts
├── orders-flow.cy.ts               ← Fase 6
├── analytics-dashboard.cy.ts       ← Fase 7
├── ai-chat.cy.ts                   ← Fase 7
├── gamification.cy.ts              ← Fase 8
└── ranking.cy.ts                   ← Fase 8
```

---

## Checklist Final Fase 9

- [ ] Configurar `jest.config.ts` con cobertura mínima del 70%
- [ ] Crear `globalSetup.ts` y `globalTeardown.ts`
- [ ] Crear `testTokens.ts` con helpers de JWT de prueba
- [ ] Crear BD de test separada (`gosyt_test_db`)
- [ ] Implementar todos los tests de integración listados
- [ ] Configurar Cypress (`cypress.config.ts`)
- [ ] Implementar `cy.login()` en `support/commands.ts`
- [ ] Implementar tests E2E de auth y órdenes
- [ ] Crear `.github/workflows/ci.yml` (ver 01-pipeline-guia.md)
- [ ] Verificar que `npm test` pasa con cobertura ≥ 70%
- [ ] Verificar que el pipeline pasa en GitHub Actions
