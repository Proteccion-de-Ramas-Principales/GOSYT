export interface ChatMessage {
    _id: string;
    orderId: number;
    companyId: number;
    userId: number;
    userName: string;
    userRole: string;
    userAvatar?: string | null;
    text: string;
    createdAt: string;
    updatedAt: string;
}

export interface SendMessagePayolad {

    orderId: number;
    text: string;

}

