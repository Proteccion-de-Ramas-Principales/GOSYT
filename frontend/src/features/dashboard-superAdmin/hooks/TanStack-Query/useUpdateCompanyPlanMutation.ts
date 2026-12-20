import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCompanySubscriptionApi } from "../../api/superAdminCompanies.api";
import { superAdminKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";
import type { UpdateManualSubscriptionPayload } from "../../types/superAdminCompany.types";

export function useUpdateCompanyPlanMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      companyId,
      payload,
    }: {
      companyId: number;
      payload: UpdateManualSubscriptionPayload;
    }) => updateCompanySubscriptionApi(companyId, payload),
    onSuccess(message) {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
      showSuccessToast(message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudo actualizar el plan"
      );
    },
  });
}
