export type FeedbackCategory = "nueva_funcion" | "mejora" | "error" | "otro";
export type FeedbackStatus = "pendiente" | "en_revision" | "implementado" | "descartado";
export type FeedbackSenderRole = "client" | "superadmin";

export interface FeedbackThreadMessage {
  senderRole: FeedbackSenderRole;
  senderName: string;
  message: string;
  createdAt: string;
}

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
  messages: FeedbackThreadMessage[];
  unreadByClient: boolean;
  unreadBySuperAdmin: boolean;
  superAdminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateFeedbackPayload {
  category: FeedbackCategory;
  subject: string;
  message: string;
}
