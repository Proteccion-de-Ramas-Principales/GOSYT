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
            // 1: extraer data de req.body, companyId y creadoPorId del token
            const data = req.body;
            const companyId = Number((req as any).user?.companyId);
            const creadoPorId = Number((req as any).user?.id);

            // 2: llamar workOrderService.createOrder(data, companyId, creadoPorId)
            const result = await workOrderService.createOrder(data, companyId, creadoPorId);
            console.log(result);
            //3: Retornar  
            res.status(201).json(result);
        } catch (error) { 
            next(error);
        }
    }

    // GET /gosyt/orders/company
    async getCompanyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = Number((req as any).user?.companyId);

            // 2: llamar al servicio y res.status(200).json(result)
            const result = await workOrderService.getCompanyOrders(companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/my  ← técnico ve solo sus órdenes
    async getMyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            // 1: extraer tecnicoId y companyId del token JWT (no de params ni body)
            const tecnicoId = Number((req as any).user?.id);
            const companyId = Number((req as any).user?.companyId);
            
            // 2: llamar al servicio y res.status(200)
            const result = await workOrderService.getMyOrders(tecnicoId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/assign
    async assignTechnician(req: Request, res: Response, next: NextFunction) {
        try {
            // 1: extraer orderId de req.params.id → Number
            // : extraer tecnicoId de req.body.tecnicoId
            // : extraer companyId del token
            const orderId = Number(req.params.id);
            const tecnicoId = Number(req.body.tecnicoId);
            const companyId = Number((req as any).user?.companyId);

            //2: llamar al servicio y res.status(200).json
            const result = await workOrderService.assignTechnician(orderId, tecnicoId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/status
    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            // 1: extraer orderId de req.params.id → Number
            //  : extraer estado de req.body.estado
            //  : extraer companyId del token
            const orderId = Number(req.params.id);
            const estado = req.body.estado;
            const companyId = Number((req as any).user?.companyId);

            // 2: llamar al servicio y res.status(200).json
            const result = await workOrderService.updateStatus(orderId, estado, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // DELETE /gosyt/orders/:id
    async deleteOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // 1: extraer orderId de req.params.id → Number
            const orderId = Number(req.params.id);
            const companyId = Number((req as any).user?.companyId)
       
            // 2: llamar al servicio y res.status(200).json
            const result = await workOrderService.deleteOrder(orderId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const workOrderController = new WorkOrderController();
