import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middlewares/authMiddleware";
import { feedbackService } from "../../services/mongoDB/feedback.service";
import { Unauthorized } from "../../utils/httpError";

class FeedbackController {
    async createFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado.");
            const { category, subject, message } = req.body;
            const result = await feedbackService.createFeedback({
                user: req.user,
                category,
                subject,
                message,
            });
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    async listMyFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado.");
            const result = await feedbackService.listMyFeedback(req.user);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async replyAsClient(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado.");
            const id = String(req.params.id || "");
            const { message } = req.body;
            const result = await feedbackService.replyAsClient({
                id,
                user: req.user,
                message,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async markMyFeedbackAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized("Usuario no autenticado.");
            const result = await feedbackService.markMyFeedbackAsRead(req.user);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async listAllFeedback(req: Request, res: Response, next: NextFunction) {
        try {
            const status = typeof req.query.status === "string" ? req.query.status : undefined;
            const category = typeof req.query.category === "string" ? req.query.category : undefined;
            const result = await feedbackService.listAllFeedback({ status, category });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async replyFeedback(req: Request, res: Response, next: NextFunction) {
        try {
            const id = String(req.params.id || "");
            const { status, reply, sendEmail } = req.body;
            const result = await feedbackService.replyFeedback({
                id,
                status,
                reply,
                sendEmail: Boolean(sendEmail),
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async deleteFeedback(req: Request, res: Response, next: NextFunction) {
        try {
            const id = String(req.params.id || "");
            const result = await feedbackService.deleteFeedback(id);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const feedbackController = new FeedbackController();
