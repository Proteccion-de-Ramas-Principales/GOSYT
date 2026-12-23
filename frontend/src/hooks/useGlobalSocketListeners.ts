import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { chatSound } from "@/features/work-orders/utils/chatSound";
import { useSocketCtx } from "@/contexts/SocketContext";
import { useAuth } from "@/contexts/AuthContexts";
import { chatKeys, evidenceKeys, feedbackKeys, superAdminKeys } from "@/lib/queryKeys";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";

export function useGlobalSocketListeners() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { socket } = useSocketCtx();
    const { user, addNotification } = useAuth();

    // Usamos useRef para mantener siempre las funciones y datos más actualizados
    // sin obligar al socket a re-registrarse cada vez que el estado de Auth cambie.
    const userRef = useRef(user);
    const addNotificationRef = useRef(addNotification);

    useEffect(() => {
        userRef.current = user;
        addNotificationRef.current = addNotification;
    }, [user, addNotification]);

    useEffect(() => {
        if (!socket) return;

        console.log("🔔 Global Listeners: Activos", {
            socketId: socket.id,
            userId: userRef.current?.id,
            role: userRef.current?.role
        });

        // Listener: Nueva orden creada
        const handleOrderCreated = (newOrder: WorkOrder) => {
            console.log("📦 Socket Event: order:created", newOrder);
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isOwnerOrJefe = currentUser.role === 'owner' || currentUser.role === 'jefe';
            const isCreatedByMe = String(newOrder.creadoPor?.id) === String(currentUser.id);
            const isAssignedToMe = newOrder.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            console.log("🔍 Created filtering:", { isCreatedByMe, isOwnerOrJefe, isAssignedToMe });

            // Notificar al Técnico si fue asignado en la creación (Campana)
            if (isAssignedToMe && currentUser.role === 'tecnico') {
                console.log("✅ Añadiendo notificación a campana (Técnico)");
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'assigned',
                    title: 'Nueva Orden Asignada',
                    message: `Te han asignado la nueva orden: ${newOrder.titulo}`,
                    fromAvatar: newOrder.creadoPor?.avatar,
                    date: new Date().toISOString(),
                    link: `/dashboard/work-orders?orderId=${newOrder.id}`
                });
            }
        };

        // Listener: Orden asignada (cambio posterior)
        const handleOrderAssigned = (data: { order: WorkOrder, actorId?: number }) => {
            console.log("📦 Socket Event: order:assigned", data);
            const { order: updated/*, actorId */ } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));


            if (isAssignedToMe && currentUser.role === 'tecnico') {
                console.log("✅ Añadiendo notificación a campana (Técnico)");
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'assigned',
                    title: 'Nueva Orden Asignada',
                    message: `Te han asignado la orden: ${updated.titulo}`,
                    fromAvatar: updated.creadoPor?.avatar,
                    date: new Date().toISOString(),
                    link: `/dashboard/work-orders?orderId=${updated.id}`
                });
            }
        };

        // Listener: Cambio de estado
        const handleStatusChanged = (data: { order: WorkOrder, actorId?: number }) => {
            console.log("📦 Socket Event: order:status_changed", data);
            const { order: updated, actorId } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isChangeByMe = String(actorId) === String(currentUser.id);
            const isOwnerOrJefe = currentUser.role === 'owner' || currentUser.role === 'jefe';
            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            const shouldNotify =
                !isChangeByMe
                && (
                    isOwnerOrJefe
                    || (isAssignedToMe && currentUser.role === 'tecnico')
                );

            // Notificar a Jefe/Owner sobre cambios de cualquier tipo
            if (shouldNotify) {
                console.log("✅ Añadiendo notificación a campana");
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'status',
                    title: 'Cambio de Estado',
                    message: `La orden ${updated.numeroOrden} cambió a ${updated.estado}`,
                    fromAvatar: updated.tecnicos?.[0]?.avatar || '/avatarsinperfil.jpg',
                    date: new Date().toISOString(),
                    link: `/dashboard/work-orders?orderId=${updated.id}`
                });
            }
        };

        //Listener: Nuevo mensaje de chat recibido en cualquier orden 
        const handleChatMessageAlert = (data: {
            orderId: number;
            numeroOrden: string;
            senderId: number;
            senderName: string;
            senderRole: string;
            text: string;
        }) => {
            console.log("💬 Socket Event: chat:new_message_alert", data);

            const currentUser = userRef.current;
            if (!currentUser) return;


            // 1. Si yo mismo envié el mensaje, no me notifico
            if (Number(data.senderId) === Number(currentUser.id)) return;

            // 2. Invalidar caché de mensajes de esa orden para que al abrir el modal pinte los datos frescos de inmediato
            queryClient.invalidateQueries({ queryKey: chatKeys.order(data.orderId) });

            // 3. Reproducir sonido de campana armónica
            chatSound.playNotificationChime();

            // 4. Mostrar Toast flotante interactivo arriba a la derecha (no ensucia la campana de notificaciones operativas)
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
                    // Al hacer clic, navega directo a la orden y abre la pestaña de chat
                    toast.onclick = () => {
                        Swal.close();
                        navigate(`/dashboard/work-orders?orderId=${data.orderId}&tab=chat`);
                    };
                    toast.onmouseenter = Swal.stopTimer;
                    toast.onmouseleave = Swal.resumeTimer;
                },
            });


        }


        const handleFeedbackClientUpdated = () => {
            queryClient.invalidateQueries({ queryKey: feedbackKeys.mine() });
        };

        const handleFeedbackSuperAdminUpdated = () => {
            queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
        };

        const handleEvidenceNewAlert = (data: {
            orderId: number;
            numeroOrden?: string;
            actorId?: number;
            actorName?: string;
            count?: number;
        }) => {
            const currentUser = userRef.current;
            if (!currentUser) return;

            queryClient.invalidateQueries({ queryKey: evidenceKeys.orderBase(data.orderId) });

            if (Number(data.actorId) === Number(currentUser.id)) return;

            const cantidad = data.count && data.count > 1 ? `${data.count} evidencias` : "1 evidencia";
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'info',
                title: `📸 ${data.actorName || 'Equipo'}`,
                text: `Subió ${cantidad} en ${data.numeroOrden || `orden #${data.orderId}`}`,
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.style.cursor = 'pointer';
                    toast.title = 'Haz clic para ver las evidencias de la orden';
                    toast.onclick = () => {
                        Swal.close();
                        navigate(`/dashboard/work-orders?orderId=${data.orderId}&tab=fotos`);
                    };
                    toast.onmouseenter = Swal.stopTimer;
                    toast.onmouseleave = Swal.resumeTimer;
                },
            });
        };

        socket.on('order:created', handleOrderCreated);
        socket.on('order:assigned', handleOrderAssigned);
        socket.on('order:status_changed', handleStatusChanged);
        socket.on('chat:new_message_alert', handleChatMessageAlert);
        socket.on('feedback:client_updated', handleFeedbackClientUpdated);
        socket.on('feedback:superadmin_updated', handleFeedbackSuperAdminUpdated);
        socket.on('evidence:new_alert', handleEvidenceNewAlert);

        return () => {
            socket.off('order:created', handleOrderCreated);
            socket.off('order:assigned', handleOrderAssigned);
            socket.off('order:status_changed', handleStatusChanged);
            socket.off('chat:new_message_alert', handleChatMessageAlert);
            socket.off('feedback:client_updated', handleFeedbackClientUpdated);
            socket.off('feedback:superadmin_updated', handleFeedbackSuperAdminUpdated);
            socket.off('evidence:new_alert', handleEvidenceNewAlert);
        };
    }, [socket]);
}

