import { Request, Response, NextFunction } from "express";
import { notificationService } from "../services/postgreSQL/notification.service";
import { responseBuilder } from "../utils/responseBuilder";
import { BadRequest } from "../utils/httpError";

//Funcion para contruir respuestas de este controlador utilizando el builder de respuestas estandarrizado.

//Controlador para manejar notificaciones
class NotificationController {
    //send notification to all users
    async notifyUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const { targetRoles, specificUserIds, data } = req.body;
            const companyId: number = Number((req as any).user.companyId);
            const actorId: number = Number((req as any).user.id);

            const result = await notificationService.notifyUsers(companyId, data, targetRoles, specificUserIds, actorId);
            res.status(200).json(
                responseBuilder(
                    true,
                    "Notificacion enviada correctamente",
                    {
                        notification: result,
                    }

                ));
        } catch (error) {
            next(error);
        }
    }
    //Get Notifications By Users
    async getByUserId(req: Request, res: Response, next: NextFunction) {
        try {
            const userId: number = Number((req as any).user.id);
            if (!userId) throw new Error('Error al obtener usuario');
            const result = await notificationService.getByUserId(userId);
            res.status(200).json(
                responseBuilder(
                    true,
                    "Notificaciones obtenidas correctamente",
                    {
                        notification: result,
                    }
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
            const MAX_PG_INT = 2147483647;

            if (!notificationId || notificationId <= 0) throw BadRequest('Error al obtener notificaciones');

            if (notificationId > MAX_PG_INT) {
                res.status(200).json(
                    responseBuilder(
                        true,
                        "Notificacion temporal procesada",
                        {
                            notificationMarked: {
                                notificationId: [0]
                            }
                        }
                    )
                );
                return;
            }

            const result = await notificationService.markAsRead(notificationId);
            res.status(200).json(
                responseBuilder(
                    true,
                    "Notificacion leida correctamente",
                    {
                        notificationMarked: result
                    }
                )
            );
        } catch (error) {
            next(error);
        }
    }
    //Mark all notifications as read for current user
    async markAllAsRead(req: Request, res: Response, next: NextFunction) {
        try {
            const userId: number = Number((req as any).user.id);
            if (!userId) throw new Error('Error al obtener usuario');
            const result = await notificationService.markAllAsRead(userId);
            res.status(200).json(
                responseBuilder(
                    true,
                    "Todas las notificaciones fueron marcadas como leidas",
                    {
                        notification: {
                            number: result.affectedCount,
                            type: "info",
                            message: `Se marcaron como leidas ${result.affectedCount} notificaciones`
                        }
                    }

                )
            );
        } catch (error) {
            next(error);
        }
    }
    //Clear all notifications for current user
    async clearAll(req: Request, res: Response, next: NextFunction) {
        try {
            const userId: number = Number((req as any).user.id);
            if (!userId) throw new Error('Error al obtener usuario');
            const result = await notificationService.clearAll(userId);
            res.status(200).json(
                responseBuilder(
                    true,
                    "Todas las notificaciones fueron eliminadas",
                    {
                        modifiedCount: result.deletedCount,
                        notification: {
                            number: result.deletedCount,
                            type: "info",
                            message: `Se eliminaron ${result.deletedCount} notificaciones`
                        }
                    }
                )
            );
        } catch (error) {
            next(error);
        }
    }
}
export const notificationController = new NotificationController();