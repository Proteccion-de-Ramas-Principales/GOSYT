import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteOrderEvidenceApi,
  getOrderEvidencesApi,
  uploadOrderEvidencesApi,
} from "../../api/evidence.api";
import type { EvidenceEtapa, EvidencePeriod } from "../../types/evidence.types";
import { evidenceKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";

export function useOrderEvidencesQuery(
  orderId: number,
  period: EvidencePeriod = "all",
  etapa: EvidenceEtapa | "all" = "all"
) {
  return useQuery({
    queryKey: evidenceKeys.order(orderId, period, etapa),
    queryFn: () => getOrderEvidencesApi({ orderId, period, etapa }),
    enabled: Boolean(orderId),
  });
}

export function useUploadEvidencesMutation(orderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      files: File[];
      etapa: EvidenceEtapa;
      comentario?: string;
      evidenceDate?: string;
    }) => uploadOrderEvidencesApi({ orderId, ...params }),
    onSuccess(result) {
      queryClient.invalidateQueries({ queryKey: evidenceKeys.orderBase(orderId) });
      showSuccessToast(result.message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudieron subir las evidencias."
      );
    },
  });
}

export function useDeleteEvidenceMutation(orderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (evidenceId: number) =>
      deleteOrderEvidenceApi({ orderId, evidenceId }),
    onSuccess(result) {
      queryClient.invalidateQueries({ queryKey: evidenceKeys.orderBase(orderId) });
      showSuccessToast(result.message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudo eliminar la evidencia."
      );
    },
  });
}
