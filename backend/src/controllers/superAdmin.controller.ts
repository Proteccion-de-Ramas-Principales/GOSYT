import { Request, Response, NextFunction } from 'express';
import { leadService } from '../services/mongoDB/lead.service';
import { superAdminCompanyService } from '../services/postgreSQL/superAdminCompany.service';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { Unauthorized } from '../utils/httpError';

// SuperAdminController
// Responsabilidad: Panel exclusivo para el equipo interno de GOSYT.
// Protegido por VerifyRole('superadmin') en las rutas.
class SuperAdminController {

    // GET /gosyt/superadmin/leads
    // Lista todos los leads verificados para que el admin decida aprobar o rechazar
    async getLeads(_req: Request, res: Response, next: NextFunction) {
        try {
            const result = await leadService.getVerifiedLeads();
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // POST /gosyt/superadmin/leads/approve
    // Aprueba un lead: genera Magic Link y se lo envía al cliente por correo
    async approveLead(req: Request, res: Response, next: NextFunction) {
        try {
            // El correo del lead viene en el body, la URL del frontend en el env
            const { email } = req.body;
            const urlFront = process.env.FRONTEND_URL || 'http://localhost:5173';

            const result = await leadService.approveLead(email, urlFront);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // POST /gosyt/superadmin/leads/reject
    // Rechaza un lead con un motivo opcional
    async rejectLead(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, reason } = req.body;
            const result = await leadService.rejectLead(email, reason);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // POST /gosyt/superadmin/leads/request-correction
    // Solicita corrección/subsanación a un lead manteniendo estado Pendiente
    async requestLeadCorrection(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, comment } = req.body;
            const urlFront = process.env.FRONTEND_URL || 'http://localhost:5173';
            const result = await leadService.requestLeadCorrection(email, comment, urlFront);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    //DELETE /gosyt/superadmin/leads/deleted/:id
    async deletedLead(req: Request, res:Response, next:NextFunction){
            try {
                const id = req.params.id;

                if (!id) {
                    res.status(400).json({ success: false, message: 'ID requerido.' });
                    return;
                }

                const result = await leadService.deletedLead(String(id));
                res.status(200).json(result);
                
            } catch (error) {
                next(error);
            }
        }

    // GET /gosyt/superadmin/metrics — Métricas globales SaaS (KPIs y MRR)
    async getMetrics(_req: Request, res: Response, next: NextFunction) {
        try {
            const result = await superAdminCompanyService.getGlobalMetrics();
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/superadmin/companies — Listado paginado y filtrable de empresas
    async listCompanies(req: Request, res: Response, next: NextFunction) {
        try {
            const { search, status, page, limit } = req.query;
            const result = await superAdminCompanyService.listCompanies({
                search: typeof search === 'string' ? search : undefined,
                status: typeof status === 'string' ? status : undefined,
                page: page ? Number(page) : undefined,
                limit: limit ? Number(limit) : undefined,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/superadmin/companies/:id — Detalle completo de una empresa
    async getCompanyDetail(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = Number(req.params.id);
            const result = await superAdminCompanyService.getCompanyDetail(companyId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/superadmin/companies/:id/subscription — Asignar plan o extender días manualmente
    async updateCompanySubscription(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado');
            const companyId = Number(req.params.id);
            const result = await superAdminCompanyService.updateManualSubscription(
                companyId,
                req.body,
                { id: Number(req.user.id), role: req.user.role }
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // PATCH /gosyt/superadmin/companies/:id/status — Suspender o reactivar empresa
    async toggleCompanyStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado');
            const companyId = Number(req.params.id);
            const { isActive, reason } = req.body;
            const result = await superAdminCompanyService.toggleCompanyStatus(
                companyId,
                isActive,
                {
                    id: Number(req.user.id),
                    role: req.user.role,
                    companyId: Number(req.user.companyId),
                },
                reason
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // DELETE /gosyt/superadmin/companies/:id — Destrucción total en cascada
    async destroyCompany(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado');
            const companyId = Number(req.params.id);
            const { confirmName, reason } = req.body || {};
            const result = await superAdminCompanyService.destroyCompany(
                companyId,
                confirmName,
                {
                    id: Number(req.user.id),
                    role: req.user.role,
                    companyId: Number(req.user.companyId),
                },
                reason
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const superAdminController = new SuperAdminController();
