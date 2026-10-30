
// useSocket.ts Hook Manejo de los eventos para actualizar cache de TanStack en teimpo real y sincronizado
import { useRef, useEffect } from "react";
import { useSocketCtx } from "@/contexts/SocketContext";
import { useAuth } from "@/contexts/AuthContexts";
import type { WorkOrder } from "../../types/workOrder.types";
import { useQueryClient } from "@tanstack/react-query";
import { workOrdersKeys } from "@/lib/queryKeys";



export function useSocketOrders() {

    const { user } = useAuth();
    const { socket } = useSocketCtx();
    const queryClient = useQueryClient();

    const queryKey = workOrdersKeys.list({
        userId: user?.id,
        companyId: user?.companyId,
        role: user?.role,
    });
    //referencias para evitar stale props en los efectos
    const userRef = useRef(user);

    //uso de useRef para mantener actualizado el valor de user y company
    useEffect(() => {
        userRef.current = user;
    }, [user]);

    //LISTENERS WEBSOCKET — actualización en tiempo real
    useEffect(() => {
        if (!socket) return;

        //Nueva orden creada → agregar al tope de la lista (solo si aplica al usuario)
        const handleCreateOrder = (newOrder: WorkOrder) => {

            const currentUser = userRef.current;

            const isForMe = currentUser?.role !== 'tecnico' || newOrder.tecnicos.some(t => Number(t.id) === Number(currentUser?.id));

            if (isForMe) {
                queryClient.setQueryData(queryKey, (prev: WorkOrder[] | undefined) => {

                    if (!prev) return [newOrder];

                    const exists = prev.some(o => String(o.id) === String(newOrder.id));
                    if (exists) return prev;

                    return [newOrder, ...prev]

                });
            }
        };

        //Orden asignada a un técnico → reemplazar o AGREGAR a la lista
        const handleAssignOrder = (data: { order: WorkOrder, actorId?: number }) => {
            const currentUser = userRef.current;
            const updated = data.order;
            const isForMe = currentUser?.role !== 'tecnico' || updated.tecnicos.some(t => Number(t.id) === Number(currentUser?.id));

            queryClient.setQueryData(queryKey, (prev: WorkOrder[] | undefined) => {

                // No hay ordenes en cache => si es para mi la agrega
                if (!prev) {
                    return isForMe ? [updated] : []
                }

                //No es para mi => la quitara del cache o no la agega
                if (!isForMe) {
                    return prev.filter(o => o.id !== updated.id);
                }

                const exists = prev.some(o => o.id === updated.id);

                // Si existe la orden la actualiza, si no existe y es para mi la va agregar
                if (exists) {
                    return prev.map((o) => (o.id === updated.id ? updated : o));
                } else if (isForMe) {
                    return [updated, ...prev];
                }

                return prev;
            });
        };

        //Estado de una orden cambió → actualizar tarjeta
        const handleChangeStatus = (data: { order: WorkOrder, actorId?: number }) => {
            const updated = data.order;

            // Si la orden no es para el usuario, salir
            const currentUser = userRef.current;
            const isForMe = currentUser?.role !== 'tecnico' || updated.tecnicos.some(t => Number(t.id) === Number(currentUser?.id));

            if (!isForMe) return;

            queryClient.setQueryData(queryKey, (prev: WorkOrder[] | undefined) => {
                if (!prev) return [];
                return prev.map((o) => (o.id === updated.id ? updated : o));
            });

        };

        socket.on('order:created', handleCreateOrder);
        socket.on('order:assigned', handleAssignOrder);
        socket.on('order:status_changed', handleChangeStatus);

        //Limpiar listeners al desmontar para evitar memory leaks
        return () => {
            socket.off('order:created', handleCreateOrder);
            socket.off('order:assigned', handleAssignOrder);
            socket.off('order:status_changed', handleChangeStatus);
        };
    }, [socket, queryClient]);
}