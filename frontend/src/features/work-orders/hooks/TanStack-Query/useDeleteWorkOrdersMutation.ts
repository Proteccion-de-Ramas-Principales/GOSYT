// Hook para Eliminar una orden de trabajo y actualizar el cache de TanStack en tiempo real y sincronizado
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import type { WorkOrder } from "../../types/workOrder.types";
import { showSuccessToast } from "@/services/alert";
import { useAuth } from "@/contexts/AuthContexts";
import { workOrdersKeys } from "@/lib/queryKeys";

interface DeletePayload {
    orderId: number;
}

export function useDeleteWorkOrdersMutation() {
    const { user } = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();

    const queryKey = workOrdersKeys.list({ userId: user?.id, companyId: user?.companyId, role: user?.role });

    return useMutation({
        mutationFn: ({ orderId }: DeletePayload) => api.deleteOrder(orderId),
        onSuccess(data, { orderId }) {
            queryClient.setQueryData(queryKey, (prev: WorkOrder[]) => {
                return prev.filter((order) => order.id !== orderId);
            });

            showSuccessToast(data?.message || "Orden eliminada exitosamente");
        },
    });
}
