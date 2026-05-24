
import { Op } from "sequelize";
import { NotificationPg } from "../../models/postgreSQL/Notification.pg";


export interface NotifyData {
    userId: number;
    type: string;
    title: string;
    message: string;
    link?: string;
    isRead?: boolean;
}

/** Datos del evento sin el destinatario. Usar en NotificationService. */
export type NotifyPayload = Omit<NotifyData, 'userId'>;


export const NotificationsRepository = {
    async create(data: NotifyData): Promise<NotificationPg> {
        return await NotificationPg.create(data as any);
    },

    async getByUserId(userId: number): Promise<NotificationPg[]> {
        return NotificationPg.findAll({
            where: { userId },
            limit: 30,
            order: [['createdAt', 'DESC']]
        })
    },

    async markAsRead(notificationId: number): Promise<number[]> {
        return await NotificationPg.update(
            { isRead: true },
            {
                where: {
                    id: notificationId
                }
            }
        );
    },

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