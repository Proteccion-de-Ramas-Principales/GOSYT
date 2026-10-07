// Mutation: aprobar un lead (genera Magic Link y lo envía por correo).
// Al confirmar, invalida ['leads'] para que la lista se recargue
// desde el servidor. Nada de refetch() manual desde la página.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveLeadApi } from "../../api/superAdmin.api";
import { leadsKeys } from "@/lib/queryKeys";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export function useApproveLeadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ email }: { email: string }) =>
            approveLeadApi(email),
        onSuccess(message) {
            queryClient.invalidateQueries({ queryKey: leadsKeys.all });
            showSuccessToast(message || 'Lead aprobado. Magic Link enviado.');
        },
        onError(error) {
            showErrorToast('Error', error instanceof Error ? error.message : 'Error al aprobar');
        },
    });
}
