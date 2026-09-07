import { useQuery} from "@tanstack/react-query";
import { getCompanyWorkOrders } from "../api/workOrders.api";

export function useWorkOrdersQuery() {
    return useQuery({
        queryKey: ['work-orders'],
        queryFn: () => {
            // Peticion al bakend
            getCompanyWorkOrders
        },
    });
}