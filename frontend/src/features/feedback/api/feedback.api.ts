import { request } from "@/services/http/request";
import type { CreateFeedbackPayload, FeedbackItem } from "../types/feedback.types";

export async function createFeedbackApi(
  payload: CreateFeedbackPayload,
): Promise<{ message: string; feedback?: FeedbackItem }> {
  const res = await request("feedback", payload, { method: "POST" });

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo enviar tu feedback.");
  }

  return {
    message: (res?.message as string) || "¡Gracias por tu feedback!",
    feedback: res?.data?.feedback as FeedbackItem | undefined,
  };
}

export async function getMyFeedbackApi(): Promise<{
  items: FeedbackItem[];
  unreadCount: number;
}> {
  const res = await request("feedback/mine", undefined, { method: "GET" });

  if (!res?.success) {
    throw new Error(res?.message || "No se pudieron cargar tus solicitudes.");
  }

  const rawItems = res?.data?.feedback;
  return {
    items: Array.isArray(rawItems) ? (rawItems as FeedbackItem[]) : [],
    unreadCount: typeof res?.data?.unreadCount === "number" ? res.data.unreadCount : 0,
  };
}

export async function replyAsClientApi(params: {
  id: string;
  message: string;
}): Promise<{ message: string; feedback?: FeedbackItem }> {
  const res = await request(
    `feedback/${params.id}/reply`,
    { message: params.message },
    { method: "POST" },
  );

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo enviar tu respuesta.");
  }

  return {
    message: (res?.message as string) || "Respuesta enviada.",
    feedback: res?.data?.feedback as FeedbackItem | undefined,
  };
}

export async function markMyFeedbackReadApi(): Promise<void> {
  await request("feedback/mine/read", undefined, { method: "PATCH" });
}
