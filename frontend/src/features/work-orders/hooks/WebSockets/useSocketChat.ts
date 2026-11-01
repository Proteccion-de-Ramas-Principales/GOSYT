import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketCtx } from '@/contexts/SocketContext';
import { chatKeys } from '@/lib/queryKeys';
import type { ChatMessage } from '../../types/chat.types';



import { useEffect, useState, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketCtx } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContexts';
import { chatKeys } from '@/lib/queryKeys';
import type { ChatMessage, MessagesReadEvent, TypingEvent } from '../../types/chat.types';

export function useSocketChat(orderId: number) {
    const { socket } = useSocketCtx();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [typingUsers, setTypingUsers] = useState<string[]>([]);
    const typingTimersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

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

        // 3. Escuchar confirmación de lectura en tiempo real
        const handleMessagesRead = (data: MessagesReadEvent) => {
            if (Number(data.orderId) !== Number(orderId)) return;
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                return prev.map((msg) => {
                    const currentReadBy = Array.isArray(msg.readBy) ? msg.readBy : [];
                    if (!currentReadBy.includes(data.userId)) {
                        return { ...msg, readBy: [...currentReadBy, data.userId] };
                    }
                    return msg;
                });
            });
        };

        // 4. Escuchar evento de "escribiendo..."
        const handleTyping = (data: TypingEvent) => {
            if (Number(data.orderId) !== Number(orderId) || Number(data.userId) === Number(user?.id)) return;

            const name = data.userName;
            if (data.isTyping) {
                setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]));

                // Resetear temporizador de expiración (3s por seguridad)
                const existingTimer = typingTimersRef.current.get(name);
                if (existingTimer) clearTimeout(existingTimer);

                const timer = setTimeout(() => {
                    setTypingUsers((prev) => prev.filter((u) => u !== name));
                    typingTimersRef.current.delete(name);
                }, 3000);

                typingTimersRef.current.set(name, timer);
            } else {
                setTypingUsers((prev) => prev.filter((u) => u !== name));
                const existingTimer = typingTimersRef.current.get(name);
                if (existingTimer) {
                    clearTimeout(existingTimer);
                    typingTimersRef.current.delete(name);
                }
            }
        };

        socket.on('chat:message', handleNewMessage);
        socket.on('chat:messages_read', handleMessagesRead);
        socket.on('chat:typing', handleTyping);

        // 5. Limpieza: salir de la sala al desmontar o cambiar de orden
        return () => {
            socket.off('chat:message', handleNewMessage);
            socket.off('chat:messages_read', handleMessagesRead);
            socket.off('chat:typing', handleTyping);
            socket.emit('leave:order', orderId);

            // Limpiar timers
            typingTimersRef.current.forEach((t) => clearTimeout(t));
            typingTimersRef.current.clear();
        };
    }, [socket, orderId, queryClient, user?.id]);

    // Función para emitir estado de escritura
    const sendTyping = useCallback(
        (isTyping: boolean) => {
            if (!socket || !orderId || !user) return;
            socket.emit('chat:typing', {
                orderId,
                userId: Number(user.id),
                userName: `${user.firstName} ${user.firstLastName}`.trim(),
                isTyping,
            });
        },
        [socket, orderId, user]
    );

    return {
        typingUsers,
        sendTyping,
    };
}