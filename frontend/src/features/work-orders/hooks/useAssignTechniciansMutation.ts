import { 
    useMutation,
    useQueryClient

} from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContexts";
import { useWorkOrdersApi } from "../api/useWorkOrdersApi";
import { WorkOrder } from "../types/workOrder.types";
import { 
    showSuccessToast, 
    showErrorToast 
} from "@/services/alert";

interface AssignTechniciansInput {
    orderId: number;
    tecnicoIds: number[];
}


export function useAssignTechniciansMutation() {
    const { user} = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();

    const queryKey = [
        'work-orders', 
        user?.id, 
        user?.companyId, 
        user?.role
    ]

    return useMutation({
        mutationFn: ({orderId, tecnicoIds}: AssignTechniciansInput) => api.assignTechnicians(orderId, tecnicoIds),
        onSuccess(data){
            console.log("1) se cambio tecnicos: ", data)
            if(data?.workOrder){
                console.log("Tecnicos Mutation: ", data?.workOrder);
                // Actualizamos el array en cache
                queryClient.setQueryData(queryKey, (prev: WorkOrder[]) => {
            
                    return  prev.map((order) =>
                        order.id === data.workOrder?.id
                        ? data.workOrder
                        : order  
                    );
                });
            }
            showSuccessToast(data.message || 'Tecnicos asignados a la orden exitosamente');
        },
        onError(error) {
            showErrorToast('Error', error?.message || 'Error al asignar tecnicos a la orden' );
        }
    });
}