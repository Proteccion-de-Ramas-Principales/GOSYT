export interface AppNotification {
  id: number;
  userId?: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt?: string;
  updatedAt?: string;
  fromAvatar?: string | null;
  date?: string;
}
