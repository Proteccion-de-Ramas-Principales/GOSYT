import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useChatApi } from '../../api/useChatApi';
import { chatKeys } from '@/lib/queryKeys';
import { showErrorToast } from '@/services/alert';
import { useAuth } from '@/contexts/AuthContexts';
import type { ChatMessage } from '../../types/chat.types';

interface SendMessageInput {
    orderId: number;
    text: string;
}

export function useSendMessageMutation() {
    const { sendMessage } = useChatApi();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, text }: SendMessageInput) => sendMessage(orderId, text),
        onMutate: async ({ orderId, text }) => {
            const queryKey = chatKeys.order(orderId);
            await queryClient.cancelQueries({ queryKey });

            const previousMessages = queryClient.getQueryData<ChatMessage[]>(queryKey) || [];

            const tempId = `temp-${Date.now()}`;
            const optimisticMessage: ChatMessage = {
                _id: tempId,
                clientTempId: tempId,
                orderId,
                companyId: Number(user?.companyId || 0),
                userId: Number(user?.id || 0),
                userName: `${user?.firstName || ''} ${user?.firstLastName || ''}`.trim() || 'Yo',
                userRole: user?.role || 'tecnico',
                userAvatar: user?.avatar || null,
                text,
                readBy: [Number(user?.id || 0)],
                status: 'sending',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => [...prev, optimisticMessage]);

            return { previousMessages, tempId, queryKey };
        },
        onSuccess(newMessage, _variables, context) {
            if (!newMessage || !context) return;
            const queryKey = context.queryKey;
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                const filtered = prev.filter((m) => m._id !== context.tempId && m.clientTempId !== context.tempId);
                const exists = filtered.some((m) => m._id === newMessage._id);
                if (exists) return filtered;
                return [...filtered, { ...newMessage, status: 'sent' }];
            });
        },
        onError(error, _variables, context) {
            if (context) {
                queryClient.setQueryData<ChatMessage[]>(context.queryKey, (prev = []) =>
                    prev.map((m) =>
                        m._id === context.tempId ? { ...m, status: 'error' as const } : m
                    )
                );
            }
            showErrorToast('Error al enviar', error?.message || 'No se pudo enviar el mensaje.');
        },
    });
}