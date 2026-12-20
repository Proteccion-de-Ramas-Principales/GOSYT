import { useMutation, useQueryClient } from "@tanstack/react-query";
import { destroyCompanyApi } from "../../api/superAdminCompanies.api";
import { leadsKeys, superAdminKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";

export function useDestroyCompanyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      companyId,
      confirmName,
      reason,
    }: {
      companyId: number;
      confirmName: string;
      reason?: string;
    }) => destroyCompanyApi(companyId, confirmName, reason),
    onSuccess({ message, summary }) {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
      queryClient.invalidateQueries({ queryKey: leadsKeys.all });
      const warningNote = summary?.warnings?.length
        ? ` (${summary.warnings.join(" ")})`
        : "";
      showSuccessToast(`${message}${warningNote}`);
    },
    onError(error) {
      showErrorToast(
        "Error al eliminar empresa",
        error instanceof Error ? error.message : "Error desconocido"
      );
    },
  });
}
