import { useQuery} from "@tanstack/react-query";
import { 
    getCompanyWorkOrders,
    getMyOrders,

} from "../api/workOrders.api";
import { useAuth } from "@/contexts/AuthContexts";



export function useWorkOrdersQuery() {
    const { user } = useAuth();
    console.log("User desde query: ", user?.companyId);

    const query = useQuery({
        queryKey: ['work-orders', user?.id, user?.companyId, user?.role],
        
        enabled: !!user?.id &&  
            ( 
                user?.role === "tecnico" || 
                (
                    (user?.role === "jefe" || user?.role ==="owner") && 
                    !!user?.companyId  
                ) 
            ), // solo se ejecuta si existe  los datos neccesarios para las consultas
        queryFn: async () => {
            
            if(user?.role === "jefe" || user?.role === "owner"){
                 // Peticion al bakend
                const response = await getCompanyWorkOrders(user.companyId!); // quitar el signo ! mas adelante par mas seguridad
                
                // Retornamos la data o un array vacio si hay error
                return response?.data?.workOrder ?? [];
            }

            if(user?.role === "tecnico") {
                const response = await getMyOrders();

                return response?.data?.workOrder ?? [];
            }

            throw new Error("No estas Autorizado.");
            
        },
        
    });

    console.log("USER:", user);
    console.log("CACHE:", queryclient.getQueryCache().getAll());
    console.log("DATA:", queryclient.getQueryData([
        'work-orders',
        user?.id,
        user?.companyId,
        user?.role,
    ]));

    return query;
}

import { queryclient } from "@/lib/queryClient";


