import express, { Response, NextFunction } from "express";
import { AuthenticateToken, AuthenticatedRequest } from "../middlewares/authMiddleware";
import { feedbackController } from "../controllers/mongoDB/feedback.controller";

const routerFeedback = express.Router();

// POST /gosyt/feedback — Enviar sugerencia o reporte (usuario autenticado)
routerFeedback.post(
    "/",
    AuthenticateToken,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
        feedbackController.createFeedback(req, res, next)
);

export default routerFeedback;
