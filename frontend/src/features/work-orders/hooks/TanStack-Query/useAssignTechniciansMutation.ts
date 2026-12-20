// Hook Mutation para asignar técnicos a una orden de trabajo y actualizar el cache de TanStack en tiempo real y sincronizado
import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContexts";
import { useWorkOrdersApi } from "../../api/useWorkOrdersApi";
import { WorkOrder } from "../../types/workOrder.types";
import { workOrdersKeys } from "@/lib/queryKeys";

interface AssignTechniciansInput {
    orderId: number;
    tecnicoIds: number[];
    liderId?: number | null;
}

export function useAssignTechniciansMutation() {
    const { user } = useAuth();
    const api = useWorkOrdersApi();
    const queryClient = useQueryClient();

    const queryKey = workOrdersKeys.list({
        userId: user?.id,
        companyId: user?.companyId,
        role: user?.role,
    });

    return useMutation({
        mutationFn: ({ orderId, tecnicoIds, liderId }: AssignTechniciansInput) => 
            api.assignTechnicians(orderId, tecnicoIds, liderId),
        onSuccess(data) {
            if (data?.workOrder) {
                // Actualizamos el array en cache con fallback seguro
                queryClient.setQueryData(queryKey, (prev: WorkOrder[] = []) => {
                    return prev.map((order) =>
                        order.id === data.workOrder?.id
                            ? data.workOrder
                            : order
                    );
                });
                queryClient.invalidateQueries({ queryKey: workOrdersKeys.all });
            }
        },
    });
}
