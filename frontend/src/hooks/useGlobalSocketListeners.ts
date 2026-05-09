import { useEffect, useRef } from "react";
import { useSocketCtx } from "@/contexts/SocketContext";
import { useAuth } from "@/contexts/AuthContexts";
import { showSuccessToast } from "@/services/alert";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";

export function useGlobalSocketListeners() {
    const { socket} = useSocketCtx();
    const { user, addNotification} = useAuth();
    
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

        // Listener: Nueva orden creada
        const handleOrderCreated = (newOrder: WorkOrder) => {
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isOwnerOrJefe = currentUser.role === 'owner' || currentUser.role === 'jefe';
            const isCreatedByMe = String(newOrder.creadoPor?.id) === String(currentUser.id);
            const isAssignedToMe = newOrder.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            // Feedback para mí (Toast)
            if (isCreatedByMe) {
                showSuccessToast(`Orden ${newOrder.numeroOrden} creada`);
                return; // NO agregar a la campana (bell) para mí mismo
            }

            // Notificar a Jefe/Owner (Campana)
            if (isOwnerOrJefe) {
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'created',
                    title: 'Nueva Orden',
                    message: `Se ha creado la orden: ${newOrder.titulo}`,
                    fromAvatar: newOrder.creadoPor?.avatar,
                    date: new Date().toISOString(),
                    link: '/dashboard/work-orders'
                });
            }

            // Notificar al Técnico si fue asignado en la creación (Campana)
            if (isAssignedToMe && currentUser.role === 'tecnico') {
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'assigned',
                    title: 'Nueva Orden Asignada',
                    message: `Te han asignado la nueva orden: ${newOrder.titulo}`,
                    fromAvatar: newOrder.creadoPor?.avatar,
                    date: new Date().toISOString(),
                    link: '/dashboard/work-orders'
                });
            }
        };

        // Listener: Orden asignada (cambio posterior)
        const handleOrderAssigned = (data: { order: WorkOrder, actorId?: number }) => {
            const { order: updated, actorId } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isActor = String(actorId) === String(currentUser.id);
            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            if (isActor) {
                showSuccessToast(`Técnicos asignados a la orden ${updated.numeroOrden}`);
                return; // Limpio: sin notificación de campana para el autor
            }

            if (isAssignedToMe && currentUser.role === 'tecnico') {
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'assigned',
                    title: 'Nueva Orden Asignada',
                    message: `Te han asignado la orden: ${updated.titulo}`,
                    fromAvatar: updated.creadoPor?.avatar,
                    date: new Date().toISOString(),
                    link: '/dashboard/work-orders'
                });
            }
        };

        // Listener: Cambio de estado
        const handleStatusChanged = (data: { order: WorkOrder, actorId?: number }) => {
            const { order: updated, actorId } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isActor = String(actorId) === String(currentUser.id);
            const isOwnerOrJefe = currentUser.role === 'owner' || currentUser.role === 'jefe';
            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            if (isActor) {
                showSuccessToast(`Estado actualizado: ${updated.estado}`);
                return; // Limpio: sin notificación de campana para el autor
            }

            // Notificar a Jefe/Owner sobre cambios de cualquier tipo
            // Notificar a Técnico si la orden que cambió es de él
            if (isOwnerOrJefe || (isAssignedToMe && currentUser.role === 'tecnico')) {
                addNotificationRef.current({
                    id: Date.now(),
                    type: 'status',
                    title: 'Cambio de Estado',
                    message: `La orden ${updated.numeroOrden} cambió a ${updated.estado}`,
                    fromAvatar: updated.tecnicos?.[0]?.avatar || '/avatarsinperfil.jpg',
                    date: new Date().toISOString(),
                    link: '/dashboard/work-orders'
                });
            }
        };

        socket.on('order:created', handleOrderCreated);
        socket.on('order:assigned', handleOrderAssigned);
        socket.on('order:status_changed', handleStatusChanged);

        return () => {
            socket.off('order:created', handleOrderCreated);
            socket.off('order:assigned', handleOrderAssigned);
            socket.off('order:status_changed', handleStatusChanged);
        };
    }, [socket]); // El socket es la única dependencia real para el registro
}
