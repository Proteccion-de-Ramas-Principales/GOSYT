# 05 — Tests Completos: Fase 6 (Órdenes + Chat)

## Estrategia de Testing para Esta Fase

El chat en tiempo real (Socket.io) tiene su propia forma de testearse.
A diferencia del REST API normal, los eventos de Socket se prueban con `socket.io-client`.

```bash
# Instalar si no está:
npm install --save-dev socket.io-client
```

---

## 1️⃣ Tests Unitarios

### 📄 `backend/src/__tests__/unit/workOrder.service.test.ts`

```typescript
import workOrderService from '../../services/workOrder.service';

// TODO: Mocks de workOrderRepository, companyRepository, userRepository

describe('WorkOrderService', () => {
    // TODO: Test 1 — create() lanza error si el técnico no pertenece a la empresa
    it('should throw if technician does not belong to company', async () => {
        // Mock: findById(tecnicoId) retorna usuario con companyId diferente
        // Llamar workOrderService.create(...)
        // Esperar que lance BadRequest o Forbidden
    });

    // TODO: Test 2 — create() emite socket 'order:created' al guardar
    it('should emit order:created socket event after creating order', async () => {
        // Mock: workOrderRepository.create retorna orden fake
        // Mock: getIO().to().emit()
        // Llamar create() y verificar que emit fue llamado con 'order:created'
    });

    // TODO: Test 3 — updateStatus('completada') requiere que haya al menos 1 evidencia
    it('should throw if completing order without evidence', async () => {
        // Mock: findById retorna orden sin evidencias
        // Llamar updateStatus(id, 'completada')
        // Esperar que lance BadRequest
    });

    // TODO: Test 4 — assignTechnician() emite 'order:assigned' al técnico
    // TODO: Test 5 — getOrdersByCompany() filtra por companyId correctamente
    //   (no mezcla órdenes de empresas distintas)
});
```

---

### 📄 `backend/src/__tests__/unit/chat.service.test.ts`

```typescript
import chatService from '../../services/chat.service';

// TODO: Mock de ChatMessage (modelo de MongoDB)

describe('ChatService', () => {
    // TODO: Test 1 — saveMessage() crea el documento en MongoDB con orderId, userId y text
    it('should save message with correct fields', async () => {
        const mockCreate = jest.spyOn(ChatMessage, 'create');
        await chatService.saveMessage(42, 7, 'El técnico llegó');
        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({ orderId: 42, userId: 7, text: 'El técnico llegó' })
        );
    });

    // TODO: Test 2 — getMessages(orderId) retorna los mensajes ordenados por fecha
    it('should return messages sorted by createdAt ascending', async () => {
        // Mock: ChatMessage.find().sort() retorna array ordenado
        const messages = await chatService.getMessages(42);
        expect(messages[0].createdAt).toBeLessThanOrEqual(messages[1].createdAt);
    });

    // TODO: Test 3 — saveMessage() lanza error si text está vacío
    // TODO: Test 4 — getMessages() retorna array vacío si no hay mensajes (no lanza error)
});
```

---

## 2️⃣ Tests de Integración (REST + Socket)

### 📄 `backend/src/__tests__/integration/workOrder.routes.test.ts`

```typescript
import request from 'supertest';
import app from '../../app';
// TODO: importar helpers de tokens (generateOwnerToken, generateTechnicianToken)

describe('WorkOrder Routes', () => {
    // Test 1 — POST /orders sin token → 401
    it('POST /orders without token returns 401', async () => {
        const res = await request(app).post('/gosyt/orders').send({});
        expect(res.status).toBe(401);
    });

    // Test 2 — POST /orders con rol técnico → 403
    it('POST /orders as technician returns 403', async () => {
        const res = await request(app)
            .post('/gosyt/orders')
            .set('Authorization', `Bearer ${technicianToken}`)
            .send({ title: 'Prueba', tecnicoId: 2 });
        expect(res.status).toBe(403);
    });

    // Test 3 — POST /orders como owner con datos válidos → 201 con la orden
    it('POST /orders as owner with valid data returns 201', async () => {
        const res = await request(app)
            .post('/gosyt/orders')
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({ title: 'Reparar aire', descripcion: '...', tecnicoId: 2, prioridad: 'alta' });
        expect(res.status).toBe(201);
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data.estado).toBe('pendiente');
    });

    // TODO: Test 4 — GET /orders retorna solo órdenes de la empresa del token
    // TODO: Test 5 — PATCH /orders/:id/status a 'completada' sin evidencias → 400
    // TODO: Test 6 — GET /orders?tecnicoId=X retorna solo órdenes del técnico
});
```

---

### 📄 `backend/src/__tests__/integration/chat.socket.test.ts`

```typescript
import { io as ioClient } from 'socket.io-client';
import { createServer } from 'http';
import { Server } from 'socket.io';
// TODO: importar la lógica de socketServer.ts

describe('Chat Socket', () => {
    let clientA: any, clientB: any;

    beforeEach((done) => {
        // TODO: Crear servidor HTTP + Socket.io de prueba
        // Conectar 2 clientes (técnico y manager)
        // Ambos se unen a la room 'order_42'
        done();
    });

    afterEach(() => {
        clientA.disconnect();
        clientB.disconnect();
    });

    // Test 1 — Mensaje enviado por cliente A llega al cliente B en la misma room
    it('should receive message sent by another user in same order room', (done) => {
        clientB.on('chat:message', (msg: any) => {
            expect(msg.text).toBe('Hola técnico');
            done();
        });
        clientA.emit('chat:send-message', { orderId: 42, text: 'Hola técnico' });
    });

    // Test 2 — Mensaje de order_42 NO llega a cliente en order_99
    it('should NOT receive messages from a different order room', (done) => {
        let received = false;
        clientB.on('chat:message', () => { received = true; });
        clientA.emit('chat:send-message', { orderId: 99, text: 'Esto no debería llegar' });
        setTimeout(() => {
            expect(received).toBe(false);
            done();
        }, 200);
    });

    // TODO: Test 3 — 'order:status-changed' llega a todos en la room de la empresa
    // TODO: Test 4 — 'order:assigned' llega solo al técnico asignado
});
```

---

## 3️⃣ Tests E2E — Cypress

### 📄 `cypress/e2e/orders-flow.cy.ts`

```typescript
describe('Orders Flow', () => {

    // Test 1 — Owner crea una orden y la asigna a un técnico
    it('owner can create and assign an order', () => {
        cy.login('owner@test.com', 'password');
        cy.visit('/dashboard/orders');
        cy.get('[data-testid="btn-new-order"]').click();
        cy.get('[data-testid="order-title"]').type('Reparar caldera');
        cy.get('[data-testid="order-technician"]').select('Juan Técnico');
        cy.get('[data-testid="btn-submit-order"]').click();
        cy.contains('Reparar caldera').should('be.visible');
    });

    // Test 2 — Técnico ve la orden asignada en su lista
    it('technician sees assigned order in their list', () => {
        cy.login('tecnico@test.com', 'password');
        cy.visit('/dashboard/orders');
        cy.get('[data-testid="order-card"]').should('have.length.greaterThan', 0);
    });

    // Test 3 — El chat funciona en tiempo real
    it('chat messages appear in real time', () => {
        cy.login('owner@test.com', 'password');
        cy.visit('/dashboard/orders/1');
        cy.get('[data-testid="chat-input"]').type('¿Cuál es el estado?');
        cy.get('[data-testid="chat-send"]').click();
        cy.get('[data-testid="chat-message"]').last().should('contain', '¿Cuál es el estado?');
    });

    // TODO: Test 4 — Técnico cambia estado a 'en_progreso' → owner ve cambio en tiempo real
    // TODO: Test 5 — Técnico sube foto de evidencia → orden pasa a 'completada'
    // TODO: Test 6 — Owner reabre una orden → estado vuelve a 'reabierta'
});
```

---

## Checklist de Tests — Fase 6

- [ ] `workOrder.service.test.ts` — 5 tests unitarios
- [ ] `chat.service.test.ts` — 4 tests unitarios
- [ ] `workOrder.routes.test.ts` — 6 tests de integración HTTP
- [ ] `chat.socket.test.ts` — 4 tests de Socket.io
- [ ] `orders-flow.cy.ts` — 6 tests E2E
- [ ] Instalar `socket.io-client` en devDependencies del backend
- [ ] Verificar `npm test` pasa antes del merge a develop
