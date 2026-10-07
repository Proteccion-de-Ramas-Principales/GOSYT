// useSocket.ts Hook Manejo de los eventos para actualizar cache de TanStack en tiempo real y sincronizado
import { useRef, useEffect } from "react";
import { useSocketCtx } from "@/contexts/SocketContext";
import { useAuth } from "@/contexts/AuthContexts";
import { useQueryClient } from "@tanstack/react-query";
import type { LeadItems } from "../../types/lead.types";
import { leadsKeys } from "@/lib/queryKeys";


export function useSocketLeads() {
    const { user } = useAuth();
    const { socket } = useSocketCtx();
    const queryClient = useQueryClient();

    const queryKey = leadsKeys.list({
        userId: user?.id,
        role:user?.role,
    });

    const userRef = useRef(user);

    useEffect(()=>{
        userRef.current = user;
    }, [user]);

    //Listener WEBSOCKET — actualización en tiempo real
    useEffect(()=> {
        if(!socket) return;

        //Nuevo Lead verificado agregar al tope de la lista

        const handleLeadVeryfied = (newLead: LeadItems) => {
            const currentUser = userRef.current;

            const isForMe = currentUser?.role === 'superadmin';

            if(isForMe){
                queryClient.setQueryData(queryKey, (prev: LeadItems[] | undefined) => {
                    if(!prev) return [newLead];

                    const exists = prev.some(l => String(l._id ? l._id : l.id) === String(newLead._id || newLead.id));
                    if(exists) return prev;

                    return [newLead, ...prev]
                })
            }
        }
        
        console.log("event recibido", socket.id);
        socket.on('client-veryfied', handleLeadVeryfied);

        return () => {
            socket.off('client-veryfied', handleLeadVeryfied);
        }
    }, [socket, queryClient]);

}
