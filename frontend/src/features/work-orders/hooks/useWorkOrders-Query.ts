import { useQuery} from "@tanstack/react-query";
import { getCompanyWorkOrders } from "../api/workOrders.api";

export function useWorkOrdersQuery() {
    return useQuery({
        queryKey: ['work-orders'],
        queryFn: async () => {
            // Peticion al bakend
            const response = await getCompanyWorkOrders();
            
            // Retornamos la data o un array vacio si hay error
            return response?.data?.workOrders ?? [];
        },
    });
}