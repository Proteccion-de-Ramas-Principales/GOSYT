
import { Op } from "sequelize";
import { NotificationPg } from "../../models/postgreSQL/Notification.pg";

//Interface para guardar notificaciones en base de datos.
export interface NotifyData {
    userId: number;
    type: string;
    title: string;
    message: string;
    link?: string;
    isRead?: boolean;
}

//Datos del evento sin el destinatario. Usar en NotificationService.
export type NotifyPayload = Omit<NotifyData, 'userId'>;

//Repository para la tabla de notificaciones (PostgreSQL).
class NotificationRepositoryPg  {
    //Crear notificaciones 
    async create(data: NotifyData): Promise<NotificationPg> {
        return await NotificationPg.create(data as any);
    }
    //Obtener notificaciones por usuario.
    async getByUserId(userId: number): Promise<NotificationPg[]> {
        return NotificationPg.findAll({
            where: { userId },
            limit: 30,
            order: [['createdAt', 'DESC']]
        })
    }
    //Marcar notificaciones por id.
    async markAsRead(notificationId: number): Promise<number[]> {
        return await NotificationPg.update(
            { isRead: true },
            {
                where: {
                    id: notificationId
                }
            }
        );
    }
    //Marcar todas las notificaciones de un usuario como leidas.
    async markAllAsRead(userId: number): Promise<number> {
        const [affectedCount] = await NotificationPg.update(
            { isRead: true },
            {
                where: {
                    userId,
                    isRead: false,
                }
            }
        );
        return affectedCount;
    }
    //Eliminar todas las notificaciones de un usuario.
    async clearByUserId(userId: number): Promise<number> {
        return await NotificationPg.destroy({
            where: { userId }
        });
    }
    //Limpiar notificaciones viejas y no leidas.
    async cleanupOldNotifications(dateLimit: Date): Promise<number> {
        return await NotificationPg.destroy({
            where: {
                isRead: true,
                createdAt: {
                    [Op.lt]: dateLimit
                }
            }
        });
    }
}
export const notificationRepositoryPg = new NotificationRepositoryPg(); 