import { useQuery } from '@tanstack/react-query';
import { useChatApi } from '../../api/useChatApi';
import { chatKeys } from '@/lib/queryKeys';
import type { ChatMessage } from '../../types/chat.types';

export function useChatMessagesQuery(orderId: number) {
    const { getOrderMessages } = useChatApi();
    return useQuery<ChatMessage[]>({
        queryKey: chatKeys.order(orderId),
        queryFn: async () => {
            if (!orderId) return [];
            const response = await getOrderMessages(orderId);
            return response || [];
        },
        enabled: Boolean(orderId),
        staleTime: 1000 * 60, // 1 minuto en caché fresco
    });
}