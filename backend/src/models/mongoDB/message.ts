
import  { Schema, model, Document} from 'mongoose';


export interface IChatMessage extends Document {
    orderId: number;
    companyId: number;
    userId: number;
    userName: string;
    userRole: string;
    userAvatar?: string | null;
    text: string;
    readBy: number[];
    createdAt: Date;
    updatedAt: Date;
}

const ChatMessageSchema: Schema<IChatMessage> = new Schema({
    //indexacion para que sea mas rapido buscar los mensajes de una orden
    orderId: {
        type: Number,
        required: true
    },
    companyId:{
        type: Number,
        required:true,
        index: true,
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
    userAvatar:{
        type: String,
        default: null,
    },
    text: {
        type: String ,
        required: true,
        trim: true,
        maxlength:1500,
    },
    readBy: {
        type: [Number],
        default: [],
    },
},{timestamps: true});

ChatMessageSchema.index({ orderId: 1, createdAt: 1 });

export const ChatMessage = model<IChatMessage>(
    "ChatMessage",
    ChatMessageSchema
);