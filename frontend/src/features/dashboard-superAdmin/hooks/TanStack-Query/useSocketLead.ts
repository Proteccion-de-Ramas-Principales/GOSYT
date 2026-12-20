// useSocketLead.ts Hook Manejo de los eventos para sincronizar cache de TanStack en tiempo real
import { useRef, useEffect } from "react";
import { useSocketCtx } from "@/contexts/SocketContext";
import { useAuth } from "@/contexts/AuthContexts";
import { useQueryClient } from "@tanstack/react-query";
import type { LeadItems } from "../../types/lead.types";
import { leadsKeys } from "@/lib/queryKeys";
import { showSuccessToast } from "@/services/alert";

export function useSocketLeads() {
    const { user } = useAuth();
    const { socket } = useSocketCtx();
    const queryClient = useQueryClient();

    const userRef = useRef(user);

    useEffect(() => {
        userRef.current = user;
    }, [user]);

    // Listener WEBSOCKET — actualización en tiempo real
    useEffect(() => {
        if (!socket) return;

        const handleLeadVerified = (newLead?: LeadItems) => {
            const currentUser = userRef.current;
            const isForMe = currentUser?.role === 'superadmin';

            if (isForMe) {
                const leadName = newLead?.company || newLead?.name;
                const message = leadName
                    ? `Nuevo lead verificado: ${leadName}`
                    : "Nuevo lead verificado";
                showSuccessToast(message);

                // Invalidamos para que TanStack Query refresque los datos limpios y normalizados del servidor
                queryClient.invalidateQueries({ queryKey: leadsKeys.all });
            }
        };

        socket.on('client:verified', handleLeadVerified);

        return () => {
            socket.off('client:verified', handleLeadVerified);
        };
    }, [socket, queryClient]);
}
