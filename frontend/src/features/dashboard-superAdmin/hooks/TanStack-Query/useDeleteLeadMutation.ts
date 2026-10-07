// Mutation: eliminar definitivo de un lead rechazado.
// Al confirmar, invalida ['leads'] para que la lista se recargue
// desde el servidor. Nada de refetch() manual desde la página.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteLeadApi } from "../../api/superAdmin.api";
import { leadsKeys } from "@/lib/queryKeys";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export function useDeleteLeadMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string | number) => deleteLeadApi(id),
        onSuccess(message) {
            queryClient.invalidateQueries({ queryKey: leadsKeys.all });
            showSuccessToast(message || 'Cliente eliminado correctamente');
        },
        onError(error) {
            showErrorToast('Error', error instanceof Error ? error.message : 'Error al eliminar');
        },
    });
}
