import { Request, Response, NextFunction } from 'express';
import workOrderService from '../services/workOrder.service';

//  WorkOrderController
//  Responsabilidad: extraer datos de req y pasar al servicio.
class WorkOrderController {
    // POST /gosyt/orders crear orden
    async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // 1: extraer data de req.body, companyId y creadoPorId del token
            const data = req.body;
            const companyId = Number((req as any).user?.companyId);
            const creadoPorId = Number((req as any).user?.id);
            // 2: llamar workOrderService.createOrder(data, companyId, creadoPorId)
            const result = await workOrderService.createOrder(data, companyId, creadoPorId);
            //3: Retornar  
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }
    // GET /gosyt/orders/company obtener ordenes de la empresa
    async getCompanyOrders(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = Number((req as any).user?.companyId);
            const result = await workOrderService.getCompanyOrders(companyId);
            res.status(200).json(result);
            console.log("ordenes-empresa", result);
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
    // PATCH /gosyt/orders/:id/assign asignar tecnicos a ordenes de trabajo
    async assignTechnicians(req: Request, res: Response, next: NextFunction) {
        try {
            const orderId = Number(req?.params?.id);
            const { tecnicoIds } = req?.body; // Se espera un array: [1, 2, 3]
            const companyId = Number((req as any).user?.companyId);
            const actorId = Number((req as any).user?.id);

            const result = await workOrderService.assignTechnicians(orderId, tecnicoIds, companyId, actorId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
    // PATCH /gosyt/orders/:id/status actualizar estado de ordenes de trabajo
    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const orderId = Number(req?.params?.id);
            const estado = req?.body?.estado;
            const companyId = Number((req as any).user?.companyId);
            const actorId = Number((req as any).user?.id);
        
            const result = await workOrderService.updateStatus(orderId, estado, companyId, actorId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
    // DELETE /gosyt/orders/:id eliminar orden de trabajo
    async deleteOrder(req: Request, res: Response, next: NextFunction) {
        try {

            const orderId = Number(req?.params?.id);
            const companyId = Number((req as any).user?.companyId)

            const result = await workOrderService.deleteOrder(orderId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}
export const workOrderController = new WorkOrderController();
