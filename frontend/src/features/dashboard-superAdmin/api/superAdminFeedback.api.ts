import { request } from "@/services/http/request";
import type { FeedbackItem } from "@/features/feedback/types/feedback.types";

export async function getSuperAdminFeedbackApi(filters?: {
  status?: string;
  category?: string;
}): Promise<FeedbackItem[]> {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters?.category && filters.category !== "all") {
    params.set("category", filters.category);
  }

  const query = params.toString();
  const endpoint = query ? `superadmin/feedback?${query}` : "superadmin/feedback";
  const res = await request(endpoint, null, { method: "GET" });

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo cargar el feedback.");
  }

  return Array.isArray(res?.data?.feedback)
    ? (res.data.feedback as FeedbackItem[])
    : [];
}

export async function replyFeedbackApi(params: {
  id: string;
  status: string;
  reply?: string;
  sendEmail: boolean;
}): Promise<{ message: string; feedback?: FeedbackItem }> {
  const res = await request(
    `superadmin/feedback/${params.id}/reply`,
    {
      status: params.status,
      reply: params.reply,
      sendEmail: params.sendEmail,
    },
    { method: "PATCH" },
  );

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo actualizar el feedback.");
  }

  return {
    message: (res?.message as string) || "Feedback actualizado.",
    feedback: res?.data?.feedback as FeedbackItem | undefined,
  };
}

export async function deleteFeedbackApi(id: string): Promise<string> {
  const res = await request(`superadmin/feedback/${id}`, null, {
    method: "DELETE",
  });

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo eliminar el feedback.");
  }

  return (res?.message as string) || "Feedback eliminado.";
}
