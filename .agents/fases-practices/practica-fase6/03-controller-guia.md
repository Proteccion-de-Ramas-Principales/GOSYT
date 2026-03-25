# Guía 03 — Controller y Rutas de Órdenes

## CONCEPTO: ¿Cuál es la diferencia entre Controller y Service?

```
Request HTTP → CONTROLLER → SERVICE → Repository → BD
               (recibe req)  (lógica)
```

El controller:
- Extrae datos de `req.body`, `req.params`, `req.user`
- Llama al servicio
- Devuelve la respuesta con `res.status().json()`
- NUNCA tiene lógica de negocio

Mira cómo ya lo hiciste en `user.controller.ts`:
```typescript
async updateUser(req, res, next) {
    try {
        const id = Number(req.params.id);   // extrae del URL
        const data = req.body;               // extrae del body
        const file = req.file;               // extrae el archivo
        const currentUser = (req as any).user; // extrae del token JWT

        const result = await userServicePg.updateEmployee(id, data, file, currentUser);
        res.status(200).json(result);
    } catch (error) {
        next(error);  // delega el error al middleware de errores
    }
}
```

---

## ESQUELETO Controller — Tu tarea es completar los // TODO

Crea: `backend/src/controllers/workOrder.controller.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import workOrderService from '../services/workOrder.service.postg';

class WorkOrderController {

    // POST /gosyt/orders
    async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer data de req.body
            // TODO: extraer companyId del token (req as any).user.companyId
            // TODO: extraer creadoPorId del token (req as any).user.id
            // TODO: llamar al servicio y responder con 201
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/company/:companyId
    async getCompanyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer companyId de req.params y convertir a number
            // TODO: llamar al servicio y responder con 200
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/my
    async getMyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer tecnicoId y companyId del token JWT
            // TODO: llamar al servicio y responder con 200
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/assign
    async assignTechnician(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de params y tecnicoId del body
            // TODO: extraer companyId del token
            // TODO: llamar al servicio y responder con 200
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/status
    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de params y estado del body
            // TODO: extraer companyId del token
            // TODO: llamar al servicio y responder con 200
        } catch (error) {
            next(error);
        }
    }

    // DELETE /gosyt/orders/:id
    async deleteOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de params y llamar al servicio
        } catch (error) {
            next(error);
        }
    }
}

export const workOrderController = new WorkOrderController();
```

---

## ESQUELETO Rutas — Tu tarea es completar los // TODO

Crea: `backend/src/routes/workOrder.routes.ts`

```typescript
import express from 'express';
import { AuthenticateToken, VerifyRole } from '../middlewares/authMiddleware';
import { checkSubscription } from '../middlewares/checkSubsCription';
import { workOrderController } from '../controllers/workOrder.controller';

const routerOrders = express.Router();

// TODO: mapear cada ruta al método correspondiente del controller
// Sigue el patrón de user.routes.ts con AuthenticateToken + checkSubscription + VerifyRole

// POST /gosyt/orders  → solo owner y jefe pueden crear
// ...

// GET /gosyt/orders/my → solo técnicos ven sus propias órdenes
// ...

// GET /gosyt/orders/company/:companyId → owner y jefe ven todas
// ...

// PATCH /gosyt/orders/:id/assign → solo owner y jefe
// ...

// PATCH /gosyt/orders/:id/status → todos los roles
// ...

// DELETE /gosyt/orders/:id → solo owner
// ...

export default routerOrders;
```

---

## Preguntas de Examen

1. En `getMyOrders`, el técnico extrae su `tecnicoId` del token JWT. ¿Por qué es más seguro que recibirlo del body o params?
2. ¿Por qué la ruta `/gosyt/orders/my` debe definirse ANTES de `/gosyt/orders/:id` en Express?
3. ¿Qué pasaría si pones lógica de validación dentro del controller en lugar del servicio?
