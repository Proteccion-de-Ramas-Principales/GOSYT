import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { evidenceServicePg } from '../services/postgreSQL/evidence.service';
import { Unauthorized } from '../utils/httpError';

class EvidenceController {
    async listEvidences(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado.');
            const orderId = Number(req.params.id);
            const period = typeof req.query.period === 'string' ? req.query.period : undefined;
            const etapa = typeof req.query.etapa === 'string' ? req.query.etapa : undefined;

            const result = await evidenceServicePg.listEvidences({
                orderId,
                user: req.user,
                period,
                etapa,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async uploadEvidences(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado.');
            const orderId = Number(req.params.id);
            const files = (req.files as Express.Multer.File[]) || [];
            const { etapa, comentario, evidenceDate } = req.body || {};

            const result = await evidenceServicePg.uploadEvidences({
                orderId,
                user: req.user,
                files,
                etapa,
                comentario,
                evidenceDate,
            });
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    async deleteEvidence(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado.');
            const orderId = Number(req.params.id);
            const evidenceId = Number(req.params.evidenceId);

            const result = await evidenceServicePg.deleteEvidence({
                orderId,
                evidenceId,
                user: req.user,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const evidenceController = new EvidenceController();
