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
    const typingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    useEffect(() => {
        if (!socket || !orderId) return;
        const queryKey = chatKeys.order(orderId);

        // 1. Unirse a la sala exclusiva de la orden
        socket.emit('join:order', orderId);

        // 2. Escuchar nuevo mensaje emitido por el backend
        const handleNewMessage = (newMessage: ChatMessage) => {
            if (Number(newMessage.orderId) !== Number(orderId)) return;
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                // Eliminar cualquier mensaje optimista temporal que coincida
                const withoutOptimistic = prev.filter((m) => {
                    const isTemp = m._id.startsWith('temp-') || Boolean(m.clientTempId);
                    const isSameSender = Number(m.userId) === Number(newMessage.userId);
                    const isSameText = m.text === newMessage.text;
                    return !(isTemp && isSameSender && isSameText);
                });

                const exists = withoutOptimistic.some((m) => m._id === newMessage._id);
                if (exists) return withoutOptimistic;
                return [...withoutOptimistic, newMessage];
            });
        };

        // 3. Escuchar confirmación de lectura en tiempo real
        const handleMessagesRead = (data: MessagesReadEvent) => {
            if (Number(data.orderId) !== Number(orderId)) return;
            queryClient.setQueryData<ChatMessage[]>(queryKey, (prev = []) => {
                return prev.map((msg) => {
                    const currentReadBy = Array.isArray(msg.readBy) ? msg.readBy : [];
                    const alreadyRead = currentReadBy.some((id) => Number(id) === Number(data.userId));
                    if (!alreadyRead) {
                        return { ...msg, readBy: [...currentReadBy, Number(data.userId)] };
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
            const userName = `${user.firstName || ''} ${user.firstLastName || ''}`.trim() || 'Usuario';
            socket.emit('chat:typing', {
                orderId: Number(orderId),
                userId: Number(user.id),
                userName,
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