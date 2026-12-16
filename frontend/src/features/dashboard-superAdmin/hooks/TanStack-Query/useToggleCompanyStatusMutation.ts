import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleCompanyStatusApi } from "../../api/superAdminCompanies.api";
import { superAdminKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";

export function useToggleCompanyStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      companyId,
      isActive,
      reason,
    }: {
      companyId: number;
      isActive: boolean;
      reason?: string;
    }) => toggleCompanyStatusApi(companyId, isActive, reason),
    onSuccess(message) {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
      showSuccessToast(message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudo cambiar el estado"
      );
    },
  });
}
