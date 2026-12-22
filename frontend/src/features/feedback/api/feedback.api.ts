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
