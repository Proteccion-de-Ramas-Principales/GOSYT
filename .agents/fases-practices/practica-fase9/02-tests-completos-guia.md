# 02 — Testing: La Pirámide Completa (Fase 9)

## 🧠 El Concepto: Menos Miedo, Más Velocidad
A medida que GOSYT escala (10,000 usuarios, Módulos IA, Pagos, WebSockets), si modificas una sola línea en `user.service.ts` puedes dañar las suscripciones.
Los tests son código que prueba el código. Si tienes 100 pruebas y tardan 5 segundos, acabas de ahorrarte 5 horas de hacer clics manuales.

La Pirámide consta de:
1. **Unit Tests (Jest):** ¿La función matemática de sumar puntos falla? (Rápidos, no tocan BD).
2. **Integration Tests (Supertest):** ¿Si le mando un POST a `/orders` me devuelve un 201 y lo guarda en BD? (Medios, tocan Postgres).
3. **E2E Tests (Cypress):** ¿Si abro Chrome, escribo 'admin', hago clic en Login, me navega al Dashboard? (Lentos, simulan humanos reales).

---

## 🛠️ Esqueleto para la Práctica

### 1. El Test de Integración: API Órdenes (`backend/src/__tests__/integration/workOrder.test.ts`)

```typescript
import request from 'supertest';
import { app } from '../../app';
// TODO 1: Importa la base de datos para limpiarla antes de cada Test
import { sequelize } from '../../config/dbPostgres'; 

describe('API de Órdenes de Trabajo (Integration)', () => {
    
    // Un token falso válido para las pruebas
    let OwnerToken = 'Bearer AAA...'; 
    let TechToken = 'Bearer BBB...';

    // Se ejecuta ANTES de todos los tests
    beforeAll(async () => {
        await sequelize.sync({ force: true }); // Destruye y crea tablas
        // TODO: Inserta una empresa, un Jefe y un Técnico en BD
        // Y genera los OwnerToken usando authService.login()
    });

    // Se ejecuta TRAS todos los tests
    afterAll(async () => {
        await sequelize.close();
    });

    it('Debe devolver 401 si se intenta listar órdenes sin Token', async () => {
        const res = await request(app).get('/api/gosyt/orders');
        expect(res.status).toBe(401);
    });

    it('El Dueño debe poder crear una orden exitosamente y devuelve 201', async () => {
        const orderData = { title: 'Reparar motor', description: 'Urgente' };
        
        const res = await request(app)
            .post('/api/gosyt/orders')
            .set('Authorization', OwnerToken)
            .send(orderData);
            
        expect(res.status).toBe(201);
        expect(res.body.order.title).toBe('Reparar motor');
    });

    it('El Técnico no debe poder CREAR una orden (Devuelve 403 Forbidden)', async () => {
        const orderData = { title: 'Técnico tramposo', description: '-' };
        
        const res = await request(app)
            .post('/api/gosyt/orders')
            .set('Authorization', TechToken)
            .send(orderData);
            
        // TODO: Valida que el status HTTP bloqueó su operación (403 RoleGuard)
        expect(res.status).toBe(403);
    });
});
```

---

### 2. El Test E2E de Cypress (`frontend/cypress/e2e/login_flow.cy.js`)

```javascript
// TODO 1: En Cypress navegaremos un navegador real Chrome
describe('Flujo de Autenticación GOSYT', () => {

    it('Permite al usuario loguearse y lo redirige al Dashboard', () => {
        // 1. Va a la URL raíz
        cy.visit('http://localhost:5173');

        // 2. Encuentra el formulario e interactúa MIENTRAS GRABA UN VÍDEO
        cy.get('input[name="email"]').type('owner@test.com');
        cy.get('input[name="password"]').type('password123');
        cy.get('button[type="submit"]').click();

        // 3. Verifica que la URL haya cambiado a /dashboard
        cy.url().should('include', '/dashboard');
        
        // 4. Verifica que apareció el mensaje de bienvenida
        cy.contains('Bienvenido, Owner');
    });

});
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Para el entorno de test (`NODE_ENV=test`), ¿Usas la base de datos `gosyt_db` normal o creas una base de datos exclusiva llamada `gosyt_test_db`? ¿Por qué es un pecado mortal usar la misma?
2. En Jest usamos `beforeAll(async () => { await sequelize.sync({ force: true }) })`. ¿Qué hace el flag `force: true` de Sequelize y por qué JAMÁS debes poner eso si la variable es `NODE_ENV=production`?
