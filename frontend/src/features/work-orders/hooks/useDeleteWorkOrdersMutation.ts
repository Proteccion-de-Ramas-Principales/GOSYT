import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'
import { useWorkOrdersApi } from '../api/useWorkOrdersApi'
import type { WorkOrder } from '../types/workOrder.types'
import { showSuccessToast } from "@/services/alert"
import { useAuth } from "@/contexts/AuthContexts"


export function useDeleteWorkOrdersMutation () {
    const { user } = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();

    const queryKey = [
        'work-orders',
        user?.id,
        user?.companyId,
        user?.role
    ]

    return useMutation({
        mutationFn: ( orderId: number) => api.deleteOrder(orderId),
        onSuccess(data, orderId){
            console.log("Data orderId: ", orderId);
            console.log("Dekete Kery: ", queryKey);
            console.log("CACHE ANTES: ", queryClient.getQueryData(queryKey));

            queryClient.setQueryData(queryKey, (prev: WorkOrder[]) => {
                return prev.filter(order => order.id !== orderId)
            });

            console.log("CHACHE DESPUES: ", queryClient.getQueryData(queryKey));
            showSuccessToast(data?.message || 'Orden eliminada exitosamente');

        }
    })
}