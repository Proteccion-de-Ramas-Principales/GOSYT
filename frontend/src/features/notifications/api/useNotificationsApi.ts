import { useCallback } from 'react';
import { useApiExecutor } from '@/hooks/api/useApiExecutor';
import type { AppNotification } from '../types/notification.types';

export function useNotificationsApi() {
  const { loading, executeApiCall } = useApiExecutor();

  // Obtener notificaciones del usuario autenticado
  const getMyNotifications = useCallback(async (): Promise<AppNotification[]> => {
    return executeApiCall<AppNotification[]>(
      'notifications/my',
      'GET',
      null,
      null,
      (res) => {
        const list = res?.data?.notification || res?.data?.notifications;
        return Array.isArray(list) ? list : [];
      }
    );
  }, [executeApiCall]);

  // Marcar una notificación individual como leída
  const markAsRead = useCallback(async (notificationId: number) => {
    return executeApiCall(
      `notifications/read/${notificationId}`,
      'PATCH',
      null,
      { silent: true },
      (res) => res?.data
    );
  }, [executeApiCall]);

  // Marcar todas las notificaciones como leídas
  const markAllAsRead = useCallback(async () => {
    return executeApiCall(
      'notifications/read-all',
      'PATCH',
      null,
      { silent: true },
      (res) => res?.data
    );
  }, [executeApiCall]);

  // Eliminar/limpiar todas las notificaciones del usuario
  const clearAllNotifications = useCallback(async () => {
    return executeApiCall(
      'notifications/clear',
      'DELETE',
      null,
      null,
      (res) => res?.data
    );
  }, [executeApiCall]);

  return {
    loading,
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
  };
}
