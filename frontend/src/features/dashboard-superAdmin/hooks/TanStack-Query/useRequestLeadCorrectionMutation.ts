// Mutation: solicitar corrección (subsanación) a un lead manteniendo estado Pendiente.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requestLeadCorrectionApi, type LeadCorrectionRequestResult } from "../../api/superAdmin.api";
import { leadsKeys } from "@/lib/queryKeys";
import { showSuccessToast, showErrorToast } from "@/services/alert";

export function useRequestLeadCorrectionMutation() {
    const queryClient = useQueryClient();

    return useMutation<LeadCorrectionRequestResult, Error, { email: string; comment: string }>({
        mutationFn: ({ email, comment }) => requestLeadCorrectionApi(email, comment),
        onSuccess(result) {
            queryClient.invalidateQueries({ queryKey: leadsKeys.all });
            showSuccessToast(result.message || "Solicitud de corrección enviada");
        },
        onError(error) {
            showErrorToast("Error", error instanceof Error ? error.message : "Error al solicitar corrección");
        },
    });
}
