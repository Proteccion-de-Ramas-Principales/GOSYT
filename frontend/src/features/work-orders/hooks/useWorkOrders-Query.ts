import { useQuery} from "@tanstack/react-query";
import { getCompanyWorkOrders } from "../api/workOrders.api";
import { useAuth } from "@/contexts/AuthContexts";

export function useWorkOrdersQuery() {
    const { user } = useAuth();
    console.log("User desde query: ", user?.companyId);
    return useQuery({
        queryKey: ['work-orders', user?.companyId],
        enabled: !!user?.companyId, // solo se ejecuta si existe el id de compañia
        queryFn: async () => {
            // Peticion al bakend
            const response = await getCompanyWorkOrders(user!.companyId!);
            
            // Retornamos la data o un array vacio si hay error
            return response?.data?.workOrder ?? [];
        },
        
    });
}
