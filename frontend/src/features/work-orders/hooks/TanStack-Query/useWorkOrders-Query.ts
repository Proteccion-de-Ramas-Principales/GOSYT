//Hook para obtener las ordenes de trabajos de un usuario en sincronizado con el servidor 
import { useQuery } from "@tanstack/react-query";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import { useAuth } from "@/contexts/AuthContexts";
import { workOrdersKeys } from "@/lib/queryKeys";



export function useWorkOrdersQuery() {
    const { user } = useAuth();
    const api = useWorkOrdersApi();

    const query = useQuery({
        queryKey: workOrdersKeys.list({ userId: user?.id, companyId: user?.companyId, role: user?.role }),

        enabled: !!user?.id &&
            (
                user?.role === "tecnico" ||
                (
                    (user?.role === "jefe" || user?.role === "owner") &&
                    !!user?.companyId
                )
            ), // solo se ejecuta si existe  los datos neccesarios para las consultas
        queryFn: async () => {

            if (user?.role === "jefe" || user?.role === "owner") {
                // Peticion al bakend
                const response = await api.getCompanyWorkOrders(user.companyId!); // quitar el signo ! mas adelante par mas seguridad

                // Retornamos la data o un array vacio si hay error
                return response || [];
            }

            if (user?.role === "tecnico") {
                const response = await api.getMyOrders();

                return response || [];
            }

            throw new Error("No estas Autorizado.");

        },

    });

    return query;
}


