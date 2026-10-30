import { useEffect } from 'react';
import Swal from 'sweetalert2';
import { useSocketCtx } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContexts';
import { chatSound } from '../../utils/chatSound';


export interface ChatNotificationPayload {
    orderId: number;
    numeroOrden: string;
    senderId: number;
    senderName: string;
    senderRole: string;
    text: string;
    createdAt: string;
}

interface UseChatNotificationsOptions {
    activeOrderId?: number | null; // La orden que el usuario tiene abierta actualmente en el modal
    onOpenOrderChat?: (orderId: number) => void; // Callback al hacer clic en la alerta
}

export function useChatNotifications({
    activeOrderId,
    onOpenOrderChat,
}: UseChatNotificationsOptions = {}) {

    const { socket } = useSocketCtx();
    const { user } = useAuth();

    useEffect(() => {
        if (!socket || !user) return;

        const handleNewMessageAlert = (data: ChatNotificationPayload) => {
            // 1. Regla de oro: si yo mismo escribí el mensaje, no me notifico
            if (Number(data.senderId) === Number(user.id)) return;

            // 2. Si ya tengo abierta esta orden en el modal, no muestro toast (el "pop" ya sonó en ChatTab)
            if (activeOrderId && Number(activeOrderId) === Number(data.orderId)) {
                return
            }
            // 3. Reproducir el tono armónico "Chime" (campana de alerta)
            chatSound.playNotificationChime();

            // 4. Disparar Toast interactivo con SweetAlert2
            const roleBadge = data.senderRole ? ` · ${data.senderRole}` : '';

            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'info',
                title: `💬 ${data.senderName}${roleBadge}`,
                text: `En ${data.numeroOrden}: "${data.text}"`,
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.style.cursor = 'pointer';
                    toast.title = 'Haz clic para abrir el chat de la orden';
                    // Al hacer clic sobre el toast, abre la orden de inmediato
                    toast.onclick = () => {
                        Swal.close();
                        onOpenOrderChat?.(data.orderId);
                    };
                    toast.onmouseenter = Swal.stopTimer;
                    toast.onmouseleave = Swal.resumeTimer;
                },
            });

            socket.on('chat:new_message_alert', handleNewMessageAlert);

            return () => {
                socket.off('chat:new_message_alert', handleNewMessageAlert);
            }
        };

    },[socket, user, activeOrderId, onOpenOrderChat]);
}
