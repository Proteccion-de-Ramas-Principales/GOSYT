# 02 — Backend: Servicio de Órdenes (Fase 6)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Subimos un nivel en la arquitectura. El **Service** es el Gerente.
Aquí validamos reglas de negocio (Ej: "Un técnico no puede tener más de 5 órdenes activas") ANTES de llamar al Repository. E interconectamos recursos (Ej: Emitir por WebSockets a toda la empresa que hay una nueva orden).

---

## 🛠️ Esqueleto para la Práctica

Crea el archivo `workOrder.service.ts` dentro de `backend/src/services/`. Completa los `// TODO:`

```typescript
import { workOrderRepository } from '../repositories/workOrderRepository.pg';
import { io } from '../sockets/socketServer'; // Importa el websocket global

export class WorkOrderService {

    // TODO 1: Implementar createOrder()
    // 💡 Pasos que debes codificar:
    // 1. Validar que data.title y data.description no estén vacíos.
    // 2. data.companyId DEBE ser el companyId del reqUser (para aislar datos).
    // 3. Llamar a workOrderRepository.create(data).
    // 4. Conectar WebSockets: io.to(`company_${data.companyId}`).emit('order:created', newOrder)
    // 5. Retornar la orden creada.
    async createOrder(data: any, reqUser: any) {
        // Tu código aquí
    }

    // TODO 2: Implementar getCompanyOrders()
    // Simplemente retorna workOrderRepository.findByCompanyId(reqUser.companyId)
    async getCompanyOrders(reqUser: any) {
        // Tu código aquí
    }

    // TODO 3: Implementar completeOrder(orderId, reqUser)
    // 💡 Pasos:
    // 1. Llamar al repo: updateStatus(orderId, reqUser.companyId, 'completada').
    // 2. Emitir websocket: io.to(`company_${reqUser.companyId}`).emit('order:completed', orderId).
    // (En Fase 8, aquí también llamaremos a gamificationService para dar puntos).
    async completeOrder(orderId: number, reqUser: any) {
        // Tu código aquí
    }
}

export const workOrderService = new WorkOrderService();
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Por qué extraemos el `companyId` del objeto `reqUser` (token JWT) y no confiamos en que el frontend lo mande en `req.body.companyId`?
2. La orden 45 se actualizó. ¿A quién le emitimos el Socket? `io.emit()` o `io.to('company_X').emit()`?
