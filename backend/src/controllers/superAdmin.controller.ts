import { Request, Response, NextFunction } from 'express';
import { leadService } from '../services/mongoDB/lead.service';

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
            const { correo } = req.body;
            const urlFront = process.env.FRONTEND_URL || 'http://localhost:5173';

            const result = await leadService.approveLead(correo, urlFront);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // POST /gosyt/superadmin/leads/reject
    // Rechaza un lead con un motivo opcional
    async rejectLead(req: Request, res: Response, next: NextFunction) {
        try {
            const { correo, reason } = req.body;
            const result = await leadService.rejectLead(correo, reason);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const superAdminController = new SuperAdminController();
