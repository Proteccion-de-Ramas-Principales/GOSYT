import { Request, Response, NextFunction } from "express";
import { notificationService } from "../services/notification.service.postg";
import { responseBuilder } from "../utils/response-builder";

class NotificationController {
    //send notification to all users
    async notifyUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const { targetRoles, specificUserIds, data } = req.body;
            const companyId: number = Number((req as any).user?.companyId);
            const actorId: number = Number((req as any).user.id);

            const result = await notificationService.notifyUsers(companyId, data, targetRoles, specificUserIds, actorId);
            res.status(200).json(
                responseBuilder(
                    "Notificaciones enviadas correctamente",
                    null,
                    null,
                    null,
                    null,
                    null,
                    result
                )
            )
        } catch (error) {
            next(error);
        }
    }

    //Get Notifications By Users
    async getByUserId(req: Request, res: Response, next: NextFunction) {
        try {
            const userId: number = Number((req as any).user.id);
            if (!userId) throw new Error('Error al obtener usuario');
            const notifications = await notificationService.getByUserId(userId);
            res.status(200).json(
                responseBuilder(
                    "Notificaciones obtenidas correctamente",
                    null,
                    null,
                    null,
                    null,
                    null,
                    notifications,
                )
            );
        } catch (error) {
            next(error);
        }
    }
    //Mark Notifications as read
    async markAsRead(req: Request, res: Response, next: NextFunction) {
        try {
            const notificationId: number = Number(req.params.notificationId);
            if (!notificationId) throw new Error('Error al obtener notificaciones');
            const notification = await notificationService.markAsRead(notificationId);
            res.status(200).json(
                responseBuilder(
                    "Notificacion leida correctamente",
                    null,
                    null,
                    null,
                    null,
                    null,
                    notification
                )
            )

        } catch (error) {
            next(error);
        }
    }
}

export const notificationController = new NotificationController();