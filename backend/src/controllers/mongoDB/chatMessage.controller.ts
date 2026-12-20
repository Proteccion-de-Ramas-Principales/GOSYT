import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middlewares/authMiddleware";
import chatMessageService from "../../services/mongoDB/chatMessage.service";
import { Unauthorized } from "../../utils/httpError";


// orderId,
//             companyId,
//             userId,
//             userName,
//             userRole,
//             userAvatar,
//             text,


class ChatMessageController {
    
    //POST /gosyt/orders/:id/messages - Enviar mensaje al caht de la orden
    async sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if(!req.user) throw Unauthorized('Usuario no autenticado');
            const orderId = Number(req.params.id);
            const {text} = req.body;

            const companyId = Number(req.user.companyId);
            const userId = Number(req.user.id);
            const userName = `${req.user.firstName} ${req.user.firstLastName}`;
            const userRole = req.user.role;
            const userAvatar = req.user.avatar;

            const result = await chatMessageService.sendMessage({
                orderId,
                companyId,
                userId,
                userName,
                userRole,
                userAvatar,
                text,
            });

            res.status(201).json(result);
            
        } catch (error) {
            next(error);
        }
    }

    // GET /gosyt/orders/:id/messages - Obtener historial de mensajes de la orden
    async getOrderMessages(req: AuthenticatedRequest, res: Response, next: NextFunction) {

        try {
            if(!req.user) throw Unauthorized('Usuario no autenticado');

            const orderId = Number(req.params.id);
            const companyId = Number(req.user.companyId);
            const userId = Number(req.user.id);
            const userRole = req.user.role;

            const result = await chatMessageService.getOrderMessages(orderId, companyId, userId, userRole);

            res.status(200).json(result);
            
        } catch (error) {
            next(error);
        }
    }

    // POST /gosyt/work-orders/:id/messages/read - Marcar mensajes como leídos
    async markMessagesAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) throw Unauthorized('Usuario no autenticado');

            const orderId = Number(req.params.id);
            const companyId = Number(req.user.companyId);
            const userId = Number(req.user.id);
            const userRole = req.user.role;

            const result = await chatMessageService.markMessagesAsRead(orderId, companyId, userId, userRole);

            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const chatMessageController = new ChatMessageController();
export default chatMessageController;