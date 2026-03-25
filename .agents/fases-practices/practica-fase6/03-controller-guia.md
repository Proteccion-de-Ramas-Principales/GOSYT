# 03 — Backend: Controlador y Rutas de Órdenes (Fase 6)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Subimos a la capa más superficial del servidor. El **Controller** es la Puerta HTTP.
El Frontend hace un `POST /orders`, express lo intercepta y llama a este archivo.
Su trabajo es tomar el JSON (`req.body`), decirle al Servicio que trabaje, y devolver un código HTTP (`201` o `200`).

---

## 🛠️ Esqueleto para la Práctica

Crea el archivo `workOrder.controller.ts` dentro de `backend/src/controllers/`. Completa los `// TODO:`

```typescript
import { Request, Response } from 'express';
import { workOrderService } from '../services/workOrder.service';

export class WorkOrderController {

    // TODO 1: Implementar createOrder()
    // 💡 Pasos:
    // 1. Usar try/catch.
    // 2. const order = await workOrderService.createOrder(req.body, req.user);
    // 3. Responder con HTTP 201 (Created) y el JSON { message: 'Orden creada', order }
    // 4. En el catch, consologuear el error y responder HTTP 500.
    async createOrder(req: Request, res: Response) {
        // Tu código aquí
    }

    // TODO 2: Implementar getOrders()
    // 💡 Llama al servicio getCompanyOrders y envíalo con HTTP 200
    async getOrders(req: Request, res: Response) {
        // Tu código aquí
    }

    // TODO 3: Implementar completeOrder()
    // 💡 Extrae el req.params.id (Ojo, conviértelo a número con parseInt)
    // 💡 Llama al servicio completeOrder(id, req.user)
    async completeOrder(req: Request, res: Response) {
        // Tu código aquí
    }
}

export const workOrderController = new WorkOrderController();
```

---

## 2. Inyectar Rutas y Middlewares

Crea el archivo `workOrder.routes.ts` dentro de `backend/src/routes/`.

```typescript
import { Router } from 'express';
import { workOrderController } from '../controllers/workOrder.controller';
// TODO Importar AuthenticateToken y VerifyRole

const router = Router();

// TODO: Todas estas rutas deben estar protegidas por AuthenticateToken
// router.use(AuthenticateToken);

// TODO 1: Ruta POST '/' -> Llama a createOrder. 
// Solo Dueños y Jefes pueden crear (Usa VerifyRole).

// TODO 2: Ruta GET '/' -> Llama a getOrders.
// Todos los roles ('Dueño', 'Jefe', 'Empleado', 'Técnico') pueden listar.

// TODO 3: Ruta PATCH '/:id/complete' -> Llama a completeOrder.
// Solo puede ser llamado por Técnicos.

export default router;
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿El controller debe ir a PostgreSQL a buscar los datos? ¿Por qué no?
2. Si un Empleado común (no técnico) intenta hacer `PATCH /orders/1/complete`, ¿dónde exactamente se bloquea su petición (qué línea o capa lo tira)?
