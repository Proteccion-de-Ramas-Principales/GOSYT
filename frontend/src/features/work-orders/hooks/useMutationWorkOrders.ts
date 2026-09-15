import { useMutation } from "@tanstack/react-query";
import { useWorkOrdersApi } from "../api/useWorkOrdersApi";
import { CreateWorkOrderPayload } from "../types/workOrder.types";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export function useCreateWorkOrderMutation() {
    const api = useWorkOrdersApi();
    return useMutation({
        mutationFn: (payload: CreateWorkOrderPayload) => api.createOrder(payload),
        onSuccess(data) {
            showSuccessToast(data?.message || 'Orden creada exitosamente');
        },
        onError(error) {
            showErrorToast('Error', error?.message || 'Error al crear orden' );
        }
    });
};