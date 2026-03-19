import { Request, Response, NextFunction } from 'express';
import workOrderService from '../services/workOrder.service.postg';

// ─────────────────────────────────────────────────────────
//  WorkOrderController
//
//  Responsabilidad: extraer datos de req y pasar al servicio.
//  NO tiene lógica de negocio.
//
//  Regla de oro: si ves un if/else de validación aquí, está mal.
//  Eso va en el servicio.
// ─────────────────────────────────────────────────────────

class WorkOrderController {

    // POST /gosyt/orders
    async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer data de req.body
            // TODO: extraer companyId del token → Number((req as any).user.companyId)
            // TODO: extraer creadoPorId del token → Number((req as any).user.id)
            // TODO: llamar workOrderService.createOrder(data, companyId, creadoPorId)
            // TODO: res.status(201).json(result)
            throw new Error('TODO: implementar createOrder');
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/company/:companyId
    async getCompanyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer companyId de req.params.companyId y convertir a Number
            // TODO: llamar al servicio y res.status(200).json(result)
            throw new Error('TODO: implementar getCompanyOrders');
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/my  ← técnico ve solo sus órdenes
    async getMyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer tecnicoId y companyId del token JWT (no de params ni body)
            // ¿Por qué del token y no del body? → Seguridad: el usuario no puede
            // mentir sobre quién es si viene del JWT verificado por el middleware
            throw new Error('TODO: implementar getMyOrders');
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/assign
    async assignTechnician(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de req.params.id → Number
            // TODO: extraer tecnicoId de req.body.tecnicoId
            // TODO: extraer companyId del token
            // TODO: llamar al servicio y res.status(200).json
            throw new Error('TODO: implementar assignTechnician');
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/status
    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de req.params.id → Number
            // TODO: extraer estado de req.body.estado
            // TODO: extraer companyId del token
            // TODO: llamar al servicio y res.status(200).json
            throw new Error('TODO: implementar updateStatus');
        } catch (error) {
            next(error);
        }
    }

    // DELETE /gosyt/orders/:id
    async deleteOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // TODO: extraer orderId de req.params.id → Number
            // TODO: llamar al servicio y res.status(200).json
            throw new Error('TODO: implementar deleteOrder');
        } catch (error) {
            next(error);
        }
    }
}

export const workOrderController = new WorkOrderController();
