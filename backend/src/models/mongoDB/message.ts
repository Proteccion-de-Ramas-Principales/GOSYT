
import  { Schema, model, Document, trusted} from 'mongoose';


interface IChatMessage extends Document {
    orderId: number;
    userId: number;
    userName: string;
    userRole: string;
    text: string;
    createdAt: Date;
}

const ChatMessageSchema: Schema<IChatMessage> = new Schema({
    //indexacion para que sea mas rapido buscar los mensajes de una orden
    orderId: {
        type: Number,
        required: true
    },
    userId: {
        type: Number,
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    userRole: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true
    },
    createdAt:{
        type: Date,
        default: Date.now()
    },
},{timestamps: true});

export const ChatMessage = model<IChatMessage>(
    "ChatMessage",
    ChatMessageSchema
)