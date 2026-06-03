import { Request, Response, NextFunction } from "express";
import { notificationService } from "../services/notification.service";
import { responseBuilder } from "../utils/responseBuilder";

//Funcion para contruir respuestas de este controlador utilizando el builder de respuestas estandarrizado.
const responsesBuilder = (message: string, data: any ) => {
    return responseBuilder(
        message,
        null,
        null,
        null,
        null,
        null,
        data
    );
}
//Controlador para manejar notificaciones
class NotificationController {
    //send notification to all users
    async notifyUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const { targetRoles, specificUserIds, data } = req.body;
            const companyId: number = Number((req as any).user?.companyId);
            const actorId: number = Number((req as any).user.id);

            const result = await notificationService.notifyUsers(companyId, data, targetRoles, specificUserIds, actorId);
            res.status(200).json(
                responsesBuilder(
                    "Notificacion enviada correctamente",
                    result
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
                responsesBuilder(
                    "Notificaciones obtenidas correctamente",
                    result,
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
            const result= await notificationService.markAsRead(notificationId);
            res.status(200).json(
                responsesBuilder(
                    "Notificacion leida correctamente",
                    result
                )
            );
        } catch (error) {
            next(error);
        }
    }
}
export const notificationController = new NotificationController();