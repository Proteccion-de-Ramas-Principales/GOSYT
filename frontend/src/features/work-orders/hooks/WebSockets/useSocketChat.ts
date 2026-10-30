import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketCtx } from '@/contexts/SocketContext';
import { chatKeys } from '@/lib/queryKeys';
import type { ChatMessage } from '../../types/chat.types';



export function useSocketChat(orderId: number) {
    const { socket } = useSocketCtx();
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!socket || !orderId) return;
        const queryKey = chatKeys.order(orderId);
        // 1. Unirse a la sala exclusiva de la orden
        socket.emit('join:order', orderId);
        // 2. Escuchar nuevo mensaje emitido por el backend
        const handleNewMessage = (newMessage: ChatMessage) => {
            if (Number(newMessage.orderId) !== Number(orderId)) return;
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                const exists = prev.some((m) => m._id === newMessage._id);
                if (exists) return prev;
                return [...prev, newMessage];
            });
        };
        socket.on('chat:message', handleNewMessage);
        // 3. Limpieza: salir de la sala al desmontar o cambiar de orden
        return () => {
            socket.off('chat:message', handleNewMessage);
            socket.emit('leave:order', orderId);
        };
    }, [socket, orderId, queryClient]);
}