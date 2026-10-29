import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useChatApi } from '../../api/useChatApi';
import { chatKeys } from '@/lib/queryKeys';
import { showErrorToast } from '@/services/alert';
import type { ChatMessage } from '../../types/chat.types';



interface SendMessageInput {
    orderId: number;
    text: string;
}

export function useSendMessageMutation() {
    const { sendMessage } = useChatApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ orderId, text }: SendMessageInput) => sendMessage(orderId, text),
        onSuccess(newMessage, variables) {
            if (!newMessage) return;
            const queryKey = chatKeys.order(variables.orderId);
            // Actualizamos la caché de la orden si no existe todavía
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                const exists = prev.some((m) => m._id === newMessage._id);
                if (exists) return prev;
                return [...prev, newMessage];
            });
        },
        onError(error) {
            showErrorToast('Error', error?.message || 'Error al enviar el mensaje');
        },
    });
}