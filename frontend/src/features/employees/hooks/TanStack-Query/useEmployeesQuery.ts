import { useQuery } from "@tanstack/react-query";
import { useAuthApi } from "@/features/auth/api/useAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
import { employeesKeys } from "@/lib/queryKeys";
import { Iuser } from "@/types/auth";

export function useEmployeesQuery() {

    const { user } = useAuth();
    const { getAllUsersByCompany } = useAuthApi();

    const companyId = user?.companyId;
    const role = user?.role;

    return useQuery<Iuser[]>({
        queryKey: employeesKeys.list({ companyId, role }),
        enabled: !!companyId && (role === "owner" || role === "jefe"),
        queryFn: async () => {
            if (!companyId) return [];
            const data = await getAllUsersByCompany(companyId);
            return Array.isArray(data) ? data : [];
        },
        staleTime: 1000 * 60 * 3, // 3 minutos de frescura en cache
    });

}