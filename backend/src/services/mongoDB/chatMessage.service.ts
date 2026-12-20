import chatMessageRepository from "../../repositories/mongoDB/message";
import { workOrderRepository } from "../../repositories/postgreSQL/workOrder.repository.pg";
import { 
    Forbidden, 
    NotFound 
} from "../../utils/httpError";
import { responseBuilder } from "../../utils/responseBuilder";
import { 
    validateRequiredFields,
    isRoleTecnico 
} from "../../utils/validators";
import { getIO } from "../../sockets/socketServer";

//DTO de entrada para enviar un mensaje
export interface SendMessageDTO {
    orderId: number;
    text: string;
    userId: number;
    userName: string;
    userRole: string;
    userAvatar?: string | null;
    companyId: number;
}

class ChatMessageService {
    //1. Enviar un nuevo mensaje de chat y difundir por WebSocket
    async sendMessage(data: SendMessageDTO) {
        const {
            orderId,
            companyId,
            userId,
            userName,
            userRole,
            userAvatar,
            text,

        } = data;

        //Validacion de texto no vacio
        validateRequiredFields({text}, ['text']);

        //Validacion de exitencia de la orden en PostgreSQL
        const order = await workOrderRepository.findById(orderId, companyId);
        if(!order) throw NotFound('La orden de trabajo no existe o no pertenece a su empresa');


        
        //Validacion de permisos rol para tecnicos y jefes de la orden:
        //Si es tecnico, debe pertenecer al equipo asignado o ser lider
        const isTecni = isRoleTecnico(userRole);
        //const isJefe = isRoleJefe(userRole);
        if(isTecni ){
            const istecniAssigned = order.tecnicos?.some((t) => Number(t.id) === Number(userId));
            const isLider = Number(order.liderId) === Number(userId);

            if(!istecniAssigned && !isLider){
                throw Forbidden('No tienes permisos para participar en el chat de esta orden');
            }
        };

        //Guardar Mensaje en mongoDB
        const newMessage = await chatMessageRepository.create({
            orderId,
            companyId,
            userId,
            userName,
            userRole,
            userAvatar: userAvatar || null,
            text: text.trim(),
        });
         // Difundir en tiempo real
        try {
            // 1. Mensaje completo a la sala exclusiva de la orden
            getIO().to(`order_${orderId}`).emit('chat:message', newMessage);

            // 2. Alerta liviana a la sala de la empresa para notificar a quienes no tienen el chat abierto
            getIO().to(`company_${companyId}`).emit('chat:new_message_alert', {
                orderId,
                numeroOrden: order.numeroOrden,
                senderId: userId,
                senderName: userName,
                senderRole: userRole,
                text: text.trim().slice(0, 80), // Extracto breve para la vista previa
                createdAt: newMessage.createdAt,
            });

        } catch {
            console.warn(`⚠️ WebSocket no disponible al emitir mensaje en orden ${orderId}`);
        }
        
        return responseBuilder(true, 'Mensaje enviado.',{chatMessage: newMessage});

    }

    //2. Obtener el historial cronologico de mensajes de una orden
    async getOrderMessages(orderId: number, companyId: number, userId: number, userRole: string) {

         //Validacion de exitencia de la orden en PostgreSQL
        const order = await workOrderRepository.findById(orderId, companyId);
        if(!order) throw NotFound('La orden de trabajo no existe o no pertenece a su empresa');

        if (userRole === 'tecnico') {
            const isAssigned = order.tecnicos?.some((t) => Number(t.id) === Number(userId));
            const isLider = Number(order.liderId) === Number(userId);
            if (!isAssigned && !isLider) {
                throw Forbidden('No tienes permiso para ver los mensajes de esta orden');
            }
        }

        const messages = await chatMessageRepository.findByOrder(orderId, companyId);

        return responseBuilder(true, 'Historial de chat obtenido exitosamente', { chatMessage: messages });
    }

    // 3. Marcar mensajes de una orden como leídos
    async markMessagesAsRead(orderId: number, companyId: number, userId: number, userRole: string) {
        const order = await workOrderRepository.findById(orderId, companyId);
        if (!order) throw NotFound('La orden de trabajo no existe o no pertenece a su empresa');

        if (userRole === 'tecnico') {
            const isAssigned = order.tecnicos?.some((t) => Number(t.id) === Number(userId));
            const isLider = Number(order.liderId) === Number(userId);
            if (!isAssigned && !isLider) {
                throw Forbidden('No tienes permiso para interactuar con esta orden');
            }
        }

        const modifiedCount = await chatMessageRepository.markAsRead(orderId, companyId, userId);

        try {
            getIO().to(`order_${orderId}`).emit('chat:messages_read', {
                orderId,
                userId,
                readAt: new Date().toISOString(),
            });
        } catch {
            // WebSocket no disponible
        }

        return responseBuilder(true, 'Mensajes marcados como leídos', { modifiedCount });
    }
}

export const chatMessageService = new ChatMessageService();
export default chatMessageService;
