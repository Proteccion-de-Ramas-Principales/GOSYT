import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyFeedbackApi,
  markMyFeedbackReadApi,
  replyAsClientApi,
} from "../api/feedback.api";
import { feedbackKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";

export function useMyFeedbackQuery(enabled = true) {
  return useQuery({
    queryKey: feedbackKeys.mine(),
    queryFn: getMyFeedbackApi,
    enabled,
    staleTime: 30_000,
  });
}

export function useReplyAsClientMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: replyAsClientApi,
    onSuccess(result) {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.mine() });
      showSuccessToast(result.message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "No se pudo enviar tu respuesta.",
      );
    },
  });
}

export function useMarkMyFeedbackReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markMyFeedbackReadApi,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.mine() });
    },
  });
}
