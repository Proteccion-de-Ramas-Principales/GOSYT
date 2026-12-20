
import { ChatMessage , IChatMessage} from "../../models/mongoDB/message";

// DTO fuertemente tipado para crear mensaje
export interface CreateMessageData {
    orderId: number;
    companyId: number;
    userId: number;
    userName: string;
    userRole: string;
    userAvatar?: string | null;
    text: string;
}

class ChatMessageRepository {
    //QUERY: guardar nuevo mensaje en MongoDB
    async create(data: CreateMessageData): Promise<IChatMessage> {
        return await ChatMessage.create({
            ...data,
            readBy: [data.userId],
        });
    }

    //Query: Obtener historial cronologico de una orden con aislamiento multi-tenant
    async findByOrder(orderId: number, companyId: number): Promise<IChatMessage[]> {
        return await ChatMessage.find({orderId, companyId})
        .sort(({createdAt: 1})) // Del mas antiguo al mas reciente
        .lean<IChatMessage[]>()
        .exec();
    }

    //Query: Contar mensajes de una orden
    async countByOrder(orderId: number, companyId: number): Promise<number> {
        return await ChatMessage.countDocuments({orderId, companyId});
    }

    //Query: Marcar mensajes de una orden como leídos por un usuario
    async markAsRead(orderId: number, companyId: number, userId: number): Promise<number> {
        const result = await ChatMessage.updateMany(
            { orderId, companyId, readBy: { $ne: userId } },
            { $addToSet: { readBy: userId } }
        );
        return result.modifiedCount;
    }
}

export const chatMessageRepository = new ChatMessageRepository();
export default chatMessageRepository;
// This model defines the schema for the 'Message' collection in MongoDB.