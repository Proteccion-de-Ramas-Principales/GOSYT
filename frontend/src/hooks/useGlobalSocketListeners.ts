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

            // Feedback para mí (Toast)
            if (isCreatedByMe) {
                showSuccessToast(`Orden ${newOrder.numeroOrden} creada`);
                return; 
            }

            // Notificar a Jefe/Owner (Campana)
            if (isOwnerOrJefe) {
                console.log("✅ Añadiendo notificación a campana (Jefe/Owner)");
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
                console.log("✅ Añadiendo notificación a campana (Técnico)");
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
            console.log("📦 Socket Event: order:assigned", data);
            const { order: updated, actorId } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isActor = String(actorId) === String(currentUser.id);
            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            console.log("🔍 Assigned filtering:", { isActor, isAssignedToMe });

            if (isActor) {
                showSuccessToast(`Técnicos asignados a la orden ${updated.numeroOrden}`);
                return;
            }

            if (isAssignedToMe && currentUser.role === 'tecnico') {
                console.log("✅ Añadiendo notificación a campana (Técnico)");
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
            console.log("📦 Socket Event: order:status_changed", data);
            const { order: updated, actorId } = data;
            const currentUser = userRef.current;
            if (!currentUser) return;

            const isActor = String(actorId) === String(currentUser.id);
            const isOwnerOrJefe = currentUser.role === 'owner' || currentUser.role === 'jefe';
            const isAssignedToMe = updated.tecnicos?.some(t => String(t.id) === String(currentUser.id));

            console.log("🔍 Status filtering:", { isActor, isOwnerOrJefe, isAssignedToMe });

            if (isActor) {
                showSuccessToast(`Estado actualizado: ${updated.estado}`);
                return;
            }

            // Notificar a Jefe/Owner sobre cambios de cualquier tipo
            if (isOwnerOrJefe || (isAssignedToMe && currentUser.role === 'tecnico')) {
                console.log("✅ Añadiendo notificación a campana");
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
    }, [socket]);
}
