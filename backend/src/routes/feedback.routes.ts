import express, { Response, NextFunction } from "express";
import { AuthenticateToken, AuthenticatedRequest } from "../middlewares/authMiddleware";
import { feedbackController } from "../controllers/mongoDB/feedback.controller";

const routerFeedback = express.Router();

// GET /gosyt/feedback/mine — Listar solicitudes de soporte del usuario autenticado
routerFeedback.get(
    "/mine",
    AuthenticateToken,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
        feedbackController.listMyFeedback(req, res, next)
);

// PATCH /gosyt/feedback/mine/read — Marcar respuestas como leídas (limpia badge de Soporte)
routerFeedback.patch(
    "/mine/read",
    AuthenticateToken,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
        feedbackController.markMyFeedbackAsRead(req, res, next)
);

// POST /gosyt/feedback — Enviar sugerencia o reporte (usuario autenticado)
routerFeedback.post(
    "/",
    AuthenticateToken,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
        feedbackController.createFeedback(req, res, next)
);

// POST /gosyt/feedback/:id/reply — Responder dentro del hilo como cliente dueño del ticket
routerFeedback.post(
    "/:id/reply",
    AuthenticateToken,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
        feedbackController.replyAsClient(req, res, next)
);

export default routerFeedback;
