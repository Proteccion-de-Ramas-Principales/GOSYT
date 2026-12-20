// Mutation: rechazar un lead con motivo obligatorio.
// Al confirmar, invalida ['leads'] para que la lista se recargue
// desde el servidor. Nada de refetch() manual desde la página.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rejectLeadApi } from "../../api/superAdmin.api";
import { leadsKeys } from "@/lib/queryKeys";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export function useRejectLeadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ email, reason }: { email: string; reason: string }) =>
            rejectLeadApi(email, reason),
        onSuccess(message) {
            queryClient.invalidateQueries({ queryKey: leadsKeys.all });
            showSuccessToast(message || 'Lead rechazado');
        },
        onError(error) {
            showErrorToast('Error', error instanceof Error ? error.message : 'Error al rechazar');
        },
    });
}
