export type FeedbackCategory = "nueva_funcion" | "mejora" | "error" | "otro";
export type FeedbackStatus = "pendiente" | "en_revision" | "implementado" | "descartado";

export interface FeedbackItem {
  id: string;
  companyId: number;
  companyName: string;
  userId: number;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  subject: string;
  message: string;
  status: FeedbackStatus;
  superAdminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface CreateFeedbackPayload {
  category: FeedbackCategory;
  subject: string;
  message: string;
}
