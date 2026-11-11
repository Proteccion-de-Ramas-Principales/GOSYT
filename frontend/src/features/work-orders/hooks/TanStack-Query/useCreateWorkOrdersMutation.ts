// Hook para crear una orden de trabajo y actualizar el cache de TanStack en tiempo real y sincronizado
import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import { CreateWorkOrderPayload, WorkOrder } from "../../types/workOrder.types";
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
    });

    return useMutation({
        mutationFn: (payload: CreateWorkOrderPayload) => api.createOrder(payload),
        onSuccess(data) {
            if (!data?.workOrder) return;

            // 1. Actualización optimista de la lista en caché (con fallback si oldData es undefined)
            queryClient.setQueryData(queryKey, (oldData: WorkOrder[] = []) => {
                const exists = oldData.some(o => String(o.id) === String(data.workOrder.id));
                if (exists) return oldData;
                return [data.workOrder, ...oldData];
            });

            // 2. Invalida para sincronizar con la verdad del servidor
            queryClient.invalidateQueries({ queryKey: workOrdersKeys.all });
        },
    });
}