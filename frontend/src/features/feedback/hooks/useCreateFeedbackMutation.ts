import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFeedbackApi } from "../api/feedback.api";
import type { CreateFeedbackPayload } from "../types/feedback.types";
import { showErrorToast, showSuccessToast } from "@/services/alert";
import { feedbackKeys } from "@/lib/queryKeys";

export function useCreateFeedbackMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFeedbackPayload) => createFeedbackApi(payload),
    onSuccess(result) {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.mine() });
      showSuccessToast(result.message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudo enviar tu sugerencia.",
      );
    },
  });
}
