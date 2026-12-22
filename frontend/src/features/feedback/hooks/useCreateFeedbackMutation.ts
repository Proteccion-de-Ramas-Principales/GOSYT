import { useMutation } from "@tanstack/react-query";
import { createFeedbackApi } from "../api/feedback.api";
import type { CreateFeedbackPayload } from "../types/feedback.types";
import { showErrorToast, showSuccessToast } from "@/services/alert";

export function useCreateFeedbackMutation() {
  return useMutation({
    mutationFn: (payload: CreateFeedbackPayload) => createFeedbackApi(payload),
    onSuccess(result) {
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
