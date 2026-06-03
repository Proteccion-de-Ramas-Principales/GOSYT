# 05 — Tests Completos: Fase 7 (IA y Analítica)

## Estrategia de Testing

```
Pirámide de Tests GOSYT:

        /  E2E (Cypress)   \      ← Pocos, lentos, cubren flujos completos
       /  Integración       \     ← Supertest: endpoints reales con BD de prueba
      /    Unitarios         \    ← Jest: funciones aisladas con mocks
```

---

## 1️⃣ Instalación (Primera vez en el proyecto)

```bash
# En el backend
cd backend
npm install --save-dev jest ts-jest @types/jest supertest @types/supertest

# Configurar jest en package.json:
# "jest": {
#   "preset": "ts-jest",
#   "testEnvironment": "node",
#   "testMatch": ["**/__tests__/**/*.test.ts"]
# }

# En el frontend (si no está instalado)
cd frontend
npm install --save-dev cypress @testing-library/react @testing-library/jest-dom vitest
```

---

## 2️⃣ Tests Unitarios — Backend

### 📄 `backend/src/__tests__/unit/ai.service.test.ts`

```typescript
import aiService from '../../services/ai.service';

// TODO: Mock de openai
jest.mock('openai', () => ({
    default: jest.fn().mockImplementation(() => ({
        chat: {
            completions: {
                create: jest.fn().mockResolvedValue({
                    choices: [{ message: { content: 'Tienes 5 órdenes pendientes' } }],
                    usage: { total_tokens: 120 }
                })
            }
        }
    }))
}));

// TODO: Mock de analyticsRepository
jest.mock('../../repositories/analyticsRepository.pg', () => ({
    default: {
        getSummaryForContext: jest.fn().mockResolvedValue({
            companyName: 'Empresa Test',
            pendingOrders: 5,
            inProgressOrders: 3
        })
    }
}));

describe('AiService', () => {
    // TODO: Test 1 — query retorna respuesta del modelo
    it('should return AI response when query is called', async () => {
        const result = await aiService.query(1, 101, '¿Cuántas órdenes hay pendientes?');
        expect(result).toBe('Tienes 5 órdenes pendientes');
    });

    // TODO: Test 2 — query guarda en el historial de Mongo
    it('should save query to AiQueryModel', async () => {
        // Mock AiQueryModel.create
        // Llamar query
        // Verificar que mock fue llamado con los argumentos correctos
    });

    // TODO: Test 3 — buildContext incluye el nombre de la empresa
    // TODO: Test 4 — lanza error si OPENAI_API_KEY no está definida
});
```

---

### 📄 `backend/src/__tests__/unit/analytics.service.test.ts`

```typescript
import analyticsService from '../../services/analytics.service';

// TODO: Mock de analyticsRepository, AlertPg y socket

describe('AnalyticsService', () => {
    // TODO: Test 1 — getKpis retorna objeto con todas las claves
    it('should return kpis object with expected keys', async () => {
        const kpis = await analyticsService.getKpis(1, 'week');
        expect(kpis).toHaveProperty('totalOrders');
        expect(kpis).toHaveProperty('pendingOrders');
        expect(kpis).toHaveProperty('avgResolutionTime');
        expect(kpis).toHaveProperty('ordersByDay');
    });

    // TODO: Test 2 — detectOverload crea alerta cuando técnico tiene > 5 órdenes
    it('should create Alert when technician has >5 active orders', async () => {
        // Mock: getTechnicianLoad retorna [{ userId: 5, activeOrders: 7 }]
        // Esperar que AlertPg.create haya sido llamado
    });

    // TODO: Test 3 — detectOverload NO duplica alertas del mismo día
    it('should not create duplicate alert for same tech same day', async () => {
        // Mock: ya existe una alerta de hoy para el técnico
        // Esperar que AlertPg.create NO fue llamado
    });

    // TODO: Test 4 — detectOverload emite 'alert:new' por Socket cuando crea alerta
});
```

---

## 3️⃣ Tests de Integración — Backend (Supertest)

### 📄 `backend/src/__tests__/integration/ai.routes.test.ts`

```typescript
import request from 'supertest';
import app from '../../app';    // instancia de Express sin listen()

// TODO: Generar token JWT de prueba para un owner
// TODO: Mock de aiService.query (no llamar OpenAI real en tests)

describe('AI Routes', () => {
    // Test 1: Sin token → 401
    it('POST /gosyt/ai/query without token should return 401', async () => {
        const res = await request(app).post('/gosyt/ai/query').send({ message: 'test' });
        expect(res.status).toBe(401);
    });

    // Test 2: Sin message en body → 400
    it('POST /gosyt/ai/query without message should return 400', async () => {
        const res = await request(app)
            .post('/gosyt/ai/query')
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({});
        expect(res.status).toBe(400);
    });

    // Test 3: Solicitud válida → 200 con response
    it('POST /gosyt/ai/query with valid data should return 200', async () => {
        const res = await request(app)
            .post('/gosyt/ai/query')
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({ message: '¿Cuántas órdenes hay?' });
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('response');
    });

    // TODO: Test 4 — rol técnico → 403
    // TODO: Test 5 — GET /ai/history → 200 con array
});
```

---

## 4️⃣ Tests E2E — Cypress

### 📄 `cypress/e2e/analytics-dashboard.cy.ts`

```typescript
describe('Analytics Dashboard', () => {
    beforeEach(() => {
        // TODO: Login como owner (interceptar /gosyt/login y guardar token)
        cy.visit('/dashboard/analytics');
    });

    // Test 1: Página carga correctamente
    it('should show analytics dashboard for owner', () => {
        cy.get('[data-testid="kpi-total-orders"]').should('be.visible');
        cy.get('[data-testid="orders-chart"]').should('be.visible');
    });

    // Test 2: Cambiar período actualiza KPIs
    it('should update kpis when period changes', () => {
        cy.get('[data-testid="period-selector-month"]').click();
        cy.get('[data-testid="kpi-total-orders"]').should('not.contain', '0');
    });

    // Test 3: Panel de alertas muestra alertas activas
    it('should show active alerts', () => {
        cy.get('[data-testid="alert-banner"]').should('be.visible');
    });
});
```

### 📄 `cypress/e2e/ai-chat.cy.ts`

```typescript
describe('AI Chat Assistant', () => {
    // Test 1: Owner puede enviar pregunta y recibir respuesta
    it('should receive AI response when owner sends a message', () => {
        cy.visit('/dashboard/ai-chat');
        cy.get('[data-testid="ai-chat-input"]').type('¿Cuántas órdenes hay?');
        cy.get('[data-testid="ai-send-btn"]').click();
        // Interceptar la llamada al backend
        cy.intercept('POST', '/gosyt/ai/query').as('aiQuery');
        cy.wait('@aiQuery');
        cy.get('[data-testid="ai-message-assistant"]').should('be.visible');
    });
});
```

---

## 5️⃣ Resumen de Tests por Capa

| Archivo | Tipo | Tests | Cubre |
|---------|------|-------|-------|
| `ai.service.test.ts` | Unitario | 4 | Contexto, respuesta, historial, error OPENAI_KEY |
| `analytics.service.test.ts` | Unitario | 4 | KPIs, detección, deduplicación, socket |
| `ai.routes.test.ts` | Integración | 5 | Auth, validación, rol, respuesta |
| `analytics.routes.test.ts` | Integración | 5 | Auth, período, alertas, marcar leída |
| `analytics-dashboard.cy.ts` | E2E | 3 | Carga, filtro período, alertas |
| `ai-chat.cy.ts` | E2E | 2 | Envío, recepción respuesta IA |

---

## Checklist de Tests

- [ ] Configurar Jest en backend (`jest.config.ts` o `package.json`)
- [ ] Configurar Cypress en el frontend (`cypress.config.ts`)
- [ ] Crear BD de prueba separada (`gosyt_test_db`)
- [ ] Agregar scripts en `package.json`:
  - `"test:unit": "jest --testPathPattern=unit"`
  - `"test:integration": "jest --testPathPattern=integration"`
  - `"test:e2e": "cypress run"`
  - `"test": "npm run test:unit && npm run test:integration"`
- [ ] Implementar todos los tests de esta guía
- [ ] Verificar que `npm test` pasa antes de cada commit en esta fase
