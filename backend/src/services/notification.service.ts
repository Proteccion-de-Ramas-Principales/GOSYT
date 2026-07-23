import { notificationRepositoryPg} from "../repositories/postgreSQL/notification.repository.pg";
import { userRepositoryPg } from "../repositories/postgreSQL/user.repository.pg";
import { NotifyPayload } from "../repositories/postgreSQL/notification.repository.pg";
import { getIO } from "../sockets/socketServer";
import { UserPg } from "../models/postgreSQL/User.pg";
import { NotificationPg } from "../models/postgreSQL/Notification.pg";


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
    ): Promise<void> {
        try {
            // TODO 1: Buscar los usuarios de la empresa que pertenezcan a los targetRoles usando userRepositoryPg.getUsersByRoles()
            const usersDirectivos: UserPg[] = await userRepositoryPg.getUsersByRoles(companyId, targetRoles);
            // TODO 2: Mapear los usuarios directivos obtenidos para extraer únicamente sus IDs en un array
            const userIdsDirectivos: number[] = usersDirectivos.map(
                (user: UserPg) => user.id
            );
            // TODO 3: Unificar el array de IDs directivos con el array de specificUserIds
            const allUsersIds: number[] = [...userIdsDirectivos, ...specificUserIds]
            // TODO 4: Eliminar los duplicados de la lista unificada utilizando un Set de JavaScript
            const uniqueUsersIds: number[] = [...new Set(allUsersIds)];
            // TODO 5: Filtrar la lista final de IDs para excluir al actorId (si fue proporcionado) para evitar auto-notificaciones
            const usersIds: number[] = uniqueUsersIds.filter(user => user !== actorId);
            // TODO 6: Crear un array de promesas de inserción en base de datos.
            // Por cada destinatario final, debes invocar `NotificationsRepository.create({ userId, ...data })`.
            const promises = usersIds.map((userId: number) => notificationRepositoryPg.create({ userId, ...data }));
            // Ejecuta todas las inserciones en paralelo usando `Promise.all()`. 
            await Promise.all(promises);
            // TODO 7: Opcional / Sockets. Emitir por WebSocket en tiempo real a cada destinatario.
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
            // Para el Paso 2 implementaremos canales individuales, por ahora concéntrate en guardar en base de datos.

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
    async markAsRead(notificationId: number): Promise<number[]> {
        try {

            if (!notificationId) throw new Error('Notificacion no indentificada');

            const notification = await notificationRepositoryPg.markAsRead(notificationId);
            return notification;
        } catch (error) {
            console.error("❌ Error en markAsRead:", error)
            throw error;
        }
    }
    //Elimina notificaciones antiguas para mantener la base de datos limpia.
    async cleanupOldNotifications(days: number = 7): Promise<number> {
        try {
            // TODO 8: Calcular la fecha límite (hace 'days' días)
            const dateLimit: Date = new Date();
            dateLimit.setDate(dateLimit.getDate() - days);
            // TODO 9: Ejecutar un borrado masivo en Sequelize usando NotificationPg.destroy().
            // Pista: Usa el operador Op.lt para buscar las notificaciones creadas antes de la fecha límite.
            // Puedes decidir eliminar:
            //   - Notificaciones leídas antiguas (isRead: true con createdAt anterior a la fecha límite)
            //   - O cualquier notificación de más de X días.
            // Devuelve la cantidad de registros eliminados.
            const deletedNotifications = await notificationRepositoryPg.cleanupOldNotifications(dateLimit);
            return deletedNotifications;
        } catch (error) {
            console.error("❌ Error en cleanupOldNotifications:", error);
            throw error;
        }
    }
}
export const notificationService = new NotificationService();