import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import { showSuccessToast, showErrorToast } from "@/services/alert";
import { useAuth } from "@/contexts/AuthContexts";
import { WorkOrder } from "../../types/workOrder.types";
import { workOrdersKeys } from "@/lib/queryKeys";

interface UpdateStatusPayload {
    orderId: number;
    estado: string;
}

export function useUpdateStatusMutation() {
    const { user } = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();
    const queryKey = workOrdersKeys.list({ userId: user?.id, companyId: user?.companyId, role: user?.role });

    return useMutation({
        mutationFn: ({ orderId, estado }: UpdateStatusPayload) =>
            api.updateStatus(orderId, estado),
        onSuccess(data) {
            if (!data.workOrder) return;

            if (data.workOrder) {
                queryClient.setQueryData(queryKey, (prev: WorkOrder[]) => {
                    return prev.map((order) =>
                        order.id === data.workOrder?.id
                            ? { ...order, estado: data.workOrder?.estado }
                            : order,
                    );
                });
                showSuccessToast(data?.message || `Estado actualizado a ${data?.workOrder?.estado}`);
            }
        },
        onError(error) {
            showErrorToast('Error', error?.message || 'No se pudo actualizar el estado de esta orden');
        }
    });
}
