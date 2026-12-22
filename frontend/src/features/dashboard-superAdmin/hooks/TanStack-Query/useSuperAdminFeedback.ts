import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { superAdminKeys } from "@/lib/queryKeys";
import { showErrorToast, showSuccessToast } from "@/services/alert";
import {
  deleteFeedbackApi,
  getSuperAdminFeedbackApi,
  replyFeedbackApi,
} from "../../api/superAdminFeedback.api";

export function useSuperAdminFeedbackQuery(filters?: {
  status?: string;
  category?: string;
}) {
  return useQuery({
    queryKey: superAdminKeys.feedback(filters),
    queryFn: () => getSuperAdminFeedbackApi(filters),
  });
}

export function useReplyFeedbackMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      id: string;
      status: string;
      reply?: string;
      sendEmail: boolean;
    }) => replyFeedbackApi(params),
    onSuccess(result) {
      queryClient.invalidateQueries({ queryKey: [...superAdminKeys.all, "feedback"] });
      showSuccessToast(result.message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "Error al responder feedback.",
      );
    },
  });
}

export function useDeleteFeedbackMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteFeedbackApi(id),
    onSuccess(message) {
      queryClient.invalidateQueries({ queryKey: [...superAdminKeys.all, "feedback"] });
      showSuccessToast(message);
    },
    onError(error) {
      showErrorToast(
        "Error",
        error instanceof Error ? error.message : "Error al eliminar feedback.",
      );
    },
  });
}
