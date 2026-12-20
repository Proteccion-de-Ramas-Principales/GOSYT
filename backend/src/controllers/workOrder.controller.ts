import { Response, NextFunction } from 'express';
import workOrderService, { CreateWorkOrderDTO } from '../services/postgreSQL/workOrder.service';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { Unauthorized } from '../utils/httpError';


// Controller: WorkOrderController
// Responsabilidad única: Extraer parámetros HTTP (body, params, query, user)
// y delegar al servicio de negocio. No toma decisiones de dominio.

class WorkOrderController {

    // POST /gosyt/orders/create — Crear orden
    async createOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const data: CreateWorkOrderDTO = req.body;
            const companyId = Number(req.user.companyId);
            const creadoPorId = Number(req.user.id);

            const result = await workOrderService.createOrder(data, companyId, creadoPorId);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/company/:companyId — Obtener órdenes de la empresa
    async getCompanyOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const companyId = Number(req.user.companyId);
            const result = await workOrderService.getCompanyOrders(companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/my — Técnico ve solo sus órdenes
    async getMyOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const tecnicoId = Number(req.user.id);
            const companyId = Number(req.user.companyId);

            const result = await workOrderService.getMyOrders(tecnicoId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/assign — Asignar técnicos y líder a la orden
    async assignTechnicians(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const orderId = Number(req.params.id);
            const { tecnicoIds, liderId }: { tecnicoIds: number[]; liderId?: number | null } = req.body;
            const companyId = Number(req.user.companyId);
            const actorId = Number(req.user.id);

            const result = await workOrderService.assignTechnicians(orderId, tecnicoIds, companyId, actorId, liderId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/orders/:id/status — Actualizar estado del ciclo de vida
    async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const orderId = Number(req.params.id);
            const { estado }: { estado: string } = req.body;
            const companyId = Number(req.user.companyId);
            const actorId = Number(req.user.id);
            const actorRole = req.user.role;

            const result = await workOrderService.updateStatus(orderId, estado, companyId, actorId, actorRole);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // DELETE /gosyt/orders/delete/:id — Eliminar orden de trabajo
    async deleteOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado");

            const orderId = Number(req.params.id);
            const companyId = Number(req.user.companyId);

            const result = await workOrderService.deleteOrder(orderId, companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const workOrderController = new WorkOrderController();
