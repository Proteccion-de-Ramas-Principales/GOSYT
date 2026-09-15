import { useMutation } from "@tanstack/react-query";
import { useWorkOrdersApi } from "../api/useWorkOrdersApi";
import { CreateWorkOrderPayload } from "../types/workOrder.types";

export function useCreateWorkOrderMutation() {
    const api = useWorkOrdersApi();
    return useMutation({
        mutationFn: (payload: CreateWorkOrderPayload) => api.createOrder(payload)
    })
};