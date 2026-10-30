// Hook de Estado y Lógica del Chat por Orden (Orquesta TanStack Query + Sockets)
import { useCallback } from 'react';
import { useChatMessagesQuery } from './TanStack-Query/useChatMessageQuery';
import { useSendMessageMutation } from './TanStack-Query/useSendMessageMutations';
import { useSocketChat } from './WebSockets/useSocketChat'; 

export function useOrderChat(orderId: number) {

     // 1. Escuchar Sockets en tiempo real para esta orden
    useSocketChat(orderId);

    // 2. Query de mensajes en caché
    const { data: messages = [], isLoading, isFetching, refetch } = useChatMessagesQuery(orderId);

    // 3. Mutación para enviar mensaje
    const mutationSend = useSendMessageMutation();
 
    const handleSendMessage = useCallback(
        async (text: string) => {
            if (!text.trim() || !orderId) return;
            return await mutationSend.mutateAsync({ orderId, text: text.trim() });
        },
        [orderId, mutationSend]
    );

    return {
        messages,
        isLoading,
        isFetching,
        isSending: mutationSend.isPending,
        sendMessage: handleSendMessage,
        reloadMessages: refetch,
    };
}