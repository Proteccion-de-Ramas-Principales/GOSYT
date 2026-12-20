export interface ChatMessage {
    _id: string;
    orderId: number;
    companyId: number;
    userId: number;
    userName: string;
    userRole: string;
    userAvatar?: string | null;
    text: string;
    readBy?: number[];
    status?: 'sending' | 'sent' | 'delivered' | 'read' | 'error';
    clientTempId?: string;
    createdAt: string;
    updatedAt: string;
}

export interface SendMessagePayolad {
    orderId: number;
    text: string;
}

export interface TypingEvent {
    orderId: number;
    userId: number;
    userName: string;
    isTyping: boolean;
}

export interface MessagesReadEvent {
    orderId: number;
    userId: number;
    readAt: string;
}

