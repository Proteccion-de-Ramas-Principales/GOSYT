// Hook de Estado y Lógica del Chat por Orden (Orquesta TanStack Query + Sockets)
import { useCallback } from 'react';
import { useChatMessagesQuery } from './TanStack-Query/useChatMessageQuery';
import { useSendMessageMutation } from './TanStack-Query/useSendMessageMutations';
import { useSocketChat } from './WebSockets/useSocketChat'; 
import { useChatApi } from '../api/useChatApi';

export function useOrderChat(orderId: number) {

    // 1. Escuchar Sockets en tiempo real para esta orden (mensajes, lectura y typing)
    const { typingUsers, sendTyping } = useSocketChat(orderId);

    // 2. Query de mensajes en caché
    const { data: messages = [], isLoading, isFetching, refetch } = useChatMessagesQuery(orderId);

    // 3. Mutación para enviar mensaje y API para marcar lectura
    const mutationSend = useSendMessageMutation();
    const { markMessagesAsRead } = useChatApi();
 
    const handleSendMessage = useCallback(
        async (text: string) => {
            if (!text.trim() || !orderId) return;
            return await mutationSend.mutateAsync({ orderId, text: text.trim() });
        },
        [orderId, mutationSend]
    );

    const handleMarkAsRead = useCallback(async () => {
        if (!orderId) return;
        try {
            await markMessagesAsRead(orderId);
        } catch {
            // Silencioso si falla marcar lectura
        }
    }, [orderId, markMessagesAsRead]);

    return {
        messages,
        isLoading,
        isFetching,
        isSending: mutationSend.isPending,
        sendMessage: handleSendMessage,
        reloadMessages: refetch,
        typingUsers,
        sendTyping,
        markAsRead: handleMarkAsRead,
    };
}