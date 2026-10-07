// Query: lista de leads para el panel SuperAdmin.
// queryFn PURO: solo llama a la capa API (sin toasts, sin setState).
// Si el backend falla, getAllLeads lanza Error y la query entra en
// estado isError en vez de devolver [] silencioso.
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContexts";
import { getAllLeads } from "../../api/superAdmin.api";
import { leadsKeys } from "@/lib/queryKeys";

export function useGetLeadsQuery() {
    const { user } = useAuth();

    return useQuery({
        queryKey: leadsKeys.list({ userId: user?.id, role: user?.role }),
        enabled: !!user?.id && user?.role === 'superadmin',
        queryFn: getAllLeads,
    });
}
