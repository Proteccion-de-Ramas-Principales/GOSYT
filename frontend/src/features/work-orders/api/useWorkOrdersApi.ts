import { useCallback } from 'react';
import { useApiExecutor } from '@/hooks/api/useApiExecutor';
import type {
  WorkOrder,
  CreateWorkOrderPayload,
} from '../types/workOrder.types';

export function useWorkOrdersApi() {
  const { loading, executeApiCall } = useApiExecutor();

  // Crear una nueva orden (POST)
  const createOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {
      return executeApiCall(
        'orders/create',
        'POST',
        payload,
        { errorTitle: 'Error al crear la orden' },
        (res) => ({
          workOrder: res?.data?.workOrder,
          message: res?.message,
        })
      );
    },
    [executeApiCall]
  );

  // Obtener todas las órdenes de la empresa (GET)
  const getCompanyWorkOrders = useCallback(
    async (companyId: number) => {
      return executeApiCall<WorkOrder[]>(
        `orders/company/${companyId}`,
        'GET',
        null,
        { errorTitle: 'Error al obtener órdenes de la empresa' },
        (res) => (Array.isArray(res?.data?.workOrder) ? res.data.workOrder : [])
      );
    },
    [executeApiCall]
  );

  // Obtener órdenes asignadas al técnico (GET)
  const getMyOrders = useCallback(
    async () => {
      return executeApiCall<WorkOrder[]>(
        'orders/my',
        'GET',
        null,
        { errorTitle: 'Error al obtener mis órdenes asignadas' },
        (res) => (Array.isArray(res?.data?.workOrder) ? res.data.workOrder : [])
      );
    },
    [executeApiCall]
  );

  // Asignar técnicos y líder de la orden (PATCH)
  const assignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[], liderId?: number | null) => {
      return executeApiCall(
        `orders/${orderId}/assign`,
        'PATCH',
        { tecnicoIds, liderId },
        { errorTitle: 'Error al asignar técnicos a la orden' },
        (res) => ({
          workOrder: res?.data?.workOrder,
          message: res?.message,
        })
      );
    },
    [executeApiCall]
  );

  // Actualizar estado (PATCH)
  const updateStatus = useCallback(
    async (orderId: number, estado: string) => {
      return executeApiCall(
        `orders/${orderId}/status`,
        'PATCH',
        { estado },
        { errorTitle: 'Error al actualizar el estado de la orden' },
        (res) => ({
          workOrder: res?.data?.workOrder,
          message: res?.message,
        })
      );
    },
    [executeApiCall]
  );

  // Eliminar orden (DELETE)
  const deleteOrder = useCallback(
    async (orderId: number) => {
      return executeApiCall(
        `orders/delete/${orderId}`,
        'DELETE',
        null,
        { errorTitle: 'Error al eliminar la orden' },
        (res) => ({
          message: res?.message,
        })
      );
    },
    [executeApiCall]
  );

  return {
    loading,
    createOrder,
    getCompanyWorkOrders,
    getMyOrders,
    assignTechnicians,
    updateStatus,
    deleteOrder,
  };
}
