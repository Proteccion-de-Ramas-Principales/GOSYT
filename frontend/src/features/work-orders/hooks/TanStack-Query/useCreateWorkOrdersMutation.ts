// Hook para crear una orden de trabajo y actualizar el cache de TanStack en tiempo real y sincronizado
import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import { CreateWorkOrderPayload, WorkOrder } from "../../types/workOrder.types";
import { showSuccessToast, showErrorToast } from "@/services/alert";
import { useAuth } from "@/contexts/AuthContexts";
import { workOrdersKeys } from "@/lib/queryKeys";

export function useCreateWorkOrderMutation() {
    const { user } = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();

    const queryKey = workOrdersKeys.list({
        userId: user?.id,
        companyId: user?.companyId,
        role: user?.role,
    })

    return useMutation({
        mutationFn: (payload: CreateWorkOrderPayload) => api.createOrder(payload),
        onSuccess(data) {

            if (!data?.workOrder) return;

            if (data?.workOrder) {
                queryClient.setQueryData(queryKey, (oldData: WorkOrder[]) => {

                    const exists = oldData.some(o => String(o.id) === String(data.workOrder.id));

                    if(exists) return oldData;
                    

                    return [
                        data?.workOrder,
                        ...oldData
                    ]
                });
                showSuccessToast(data?.message || 'Orden creada exitosamente');
            }
        },
        onError(error) {

            showErrorToast('Error', error?.message || 'Error al crear orden');
        }
    });
};