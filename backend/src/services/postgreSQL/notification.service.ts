import { notificationRepositoryPg } from "../../repositories/postgreSQL/notification.repository.pg";
import { userRepositoryPg } from "../../repositories/postgreSQL/user.repository.pg";
import { NotifyPayload } from "../../repositories/postgreSQL/notification.repository.pg";
import { getIO } from "../../sockets/socketServer";
import { UserPg } from "../../models/postgreSQL/User.pg";
import { NotificationPg } from "../../models/postgreSQL/Notification.pg";
import { IMarkedNotificationResponse, INotificationResponse } from "../../utils/responseBuilder";



class NotificationService {
    /**
     * Coordina el guardado y despacho de notificaciones a múltiples destinatarios.
     * 
     * @param companyId ID de la empresa
     * @param data Datos de la notificación (tipo, título, mensaje, link)
     * @param targetRoles Roles a los que se les debe notificar (ej: ['owner', 'jefe'])
     * @param specificUserIds IDs de usuarios específicos a notificar (ej: técnicos asignados)
     * @param actorId ID del usuario que provoca la notificación (para excluirlo)
     */
    async notifyUsers(
        companyId: number,
        data: NotifyPayload,
        targetRoles: string[] = ['owner', 'jefe'],
        specificUserIds: number[] = [],
        actorId?: number
    ): Promise<INotificationResponse> {
        try {
            
            const usersDirectivos: UserPg[] = await userRepositoryPg.getUsersByRoles(companyId, targetRoles);
          
            const userIdsDirectivos: number[] = usersDirectivos.map(
                (user: UserPg) => user.id
            );
            // Unificar el array de IDs directivos con el array de specificUserIds
            const allUsersIds: number[] = [...userIdsDirectivos, ...specificUserIds]
            // Eliminar los duplicados de la lista unificada utilizando un Set de JavaScript
            const uniqueUsersIds: number[] = [...new Set(allUsersIds)];
            // Filtrar la lista final de IDs para excluir al actorId (si fue proporcionado) para evitar auto-notificaciones
            const usersIds: number[] = uniqueUsersIds.filter(user => user !== actorId);
            // Crear un array de promesas de inserción en base de datos.
            // Por cada destinatario final, debes invocar `NotificationsRepository.create({ userId, ...data })`.
            const promises = usersIds.map((userId: number) => notificationRepositoryPg.create({ userId, ...data }));
            // Ejecuta todas las inserciones en paralelo usando `Promise.all()`. 
            await Promise.all(promises);
            // Opcional / Sockets. Emitir por WebSocket en tiempo real a cada destinatario.
            const io = getIO();
            usersIds.forEach((userId) => {
                io.to(`user-socket-${userId}`).emit(
                    `Notifications:new`,
                    {
                        title: data.title,
                        message: data.message,
                        type: data.type,
                        link: data.link
                    }
                )
            });
            return {
                title: data.title,
                message: data.message,
                type: data.type,
                link: data.link
            }

        } catch (error) {
            console.error("❌ Error en NotificationService.notifyUsers:", error);
            throw error;
        }
    }
    //Get Notifications By Users.
    async getByUserId(userId: number): Promise<NotificationPg[]> {
        try {
            if (!userId) throw new Error('Usuario no identificado.');

            const notifications = await notificationRepositoryPg.getByUserId(userId);
            return notifications;
        } catch (error) {
            console.error("❌ Error en getByUserId:", error);
            throw error;
        }
    }
    //Mark Notifications as read.
    async markAsRead(notificationId: number): Promise<IMarkedNotificationResponse> {
        try {

            if (!notificationId) throw new Error('Notificacion no indentificada');

            const notification = await notificationRepositoryPg.markAsRead(notificationId);
            return {
                notificationId: notification
            };
        } catch (error) {
            console.error("❌ Error en markAsRead:", error)
            throw error;
        }
    }
    //Mark all notifications of a user as read.
    async markAllAsRead(userId: number): Promise<{ affectedCount: number }> {
        try {
            if (!userId) throw new Error('Usuario no identificado.');
            const affectedCount = await notificationRepositoryPg.markAllAsRead(userId);
            return { affectedCount };
        } catch (error) {
            console.error("❌ Error en markAllAsRead:", error);
            throw error;
        }
    }
    //Elimina todas las notificaciones de un usuario.
    async clearAll(userId: number): Promise<{ deletedCount: number }> {
        try {
            if (!userId) throw new Error('Usuario no identificado.');
            const deletedCount = await notificationRepositoryPg.clearByUserId(userId);
            return { deletedCount };
        } catch (error) {
            console.error("❌ Error en clearAll:", error);
            throw error;
        }
    }
    //Elimina notificaciones antiguas para mantener la base de datos limpia.
    async cleanupOldNotifications(days: number = 7): Promise<number> {
        try {
            // Calcular la fecha límite (hace 'days' días)
            const dateLimit: Date = new Date();
            dateLimit.setDate(dateLimit.getDate() - days);

            const deletedNotifications = await notificationRepositoryPg.cleanupOldNotifications(dateLimit);
            
            return deletedNotifications;
        } catch (error) {
            console.error("❌ Error en cleanupOldNotifications:", error);
            throw error;
        }
    }
}
export const notificationService = new NotificationService();