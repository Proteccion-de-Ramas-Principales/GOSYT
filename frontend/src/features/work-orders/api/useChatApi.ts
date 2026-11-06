import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import type { ChatMessage } from "../types/chat.types";





export function useChatApi () {

    const {executeApiCall } = useApiExecutor();

    //Obtener historial de mensajes de la orden
    const getOrderMessages = useCallback(
        async (orderId: number) => {
            return executeApiCall<ChatMessage[]>(
                `orders/${orderId}/messages`,
                "GET",
                null,
                null,
                (res) => (Array.isArray(res?.data.chatMessage) ? res.data.chatMessage: [])
            );
        }, [executeApiCall]
    );

    //Enviar nuevo Message de chat
    const sendMessage = useCallback(
        async(orderId: number, text: string) => {
            return executeApiCall<ChatMessage>(
                `orders/${orderId}/messages`,
                'POST',
                { text },
                null,
                (res) => res?.data?.chatMessage ?? res?.data?.ChatMessage      

            )
        }, [executeApiCall]
    );

    // Marcar mensajes de la orden como leídos
    const markMessagesAsRead = useCallback(
        async (orderId: number) => {
            return executeApiCall<{ modifiedCount: number }>(
                `orders/${orderId}/messages/read`,
                'POST',
                null,
                null,
                (res) => res?.data
            );
        }, [executeApiCall]
    );

    return {
        getOrderMessages,
        sendMessage,
        markMessagesAsRead,
    }

}






























