import { useCallback } from 'react';
import { useApiExecutor } from '@/hooks/api/useApiExecutor';
import type {
  WorkOrder,
  CreateWorkOrderPayload,
} from '../types/workOrder.types';

export function useWorkOrdersApi() {
  const { loading, executeApiCall } = useApiExecutor();

  // ── Crear una nueva orden ─────────────────────────────
  const createOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {
      return executeApiCall<WorkOrder>(
        'orders/create',
        'POST',
        payload,
        { errorTitle: 'Error al crear la orden' },
        (res) => res?.data?.workOrder
      );
    },
    [executeApiCall]
  );

  // ── Obtener todas las órdenes de la empresa ───────────
  const getCompanyOrders = useCallback(
    async (companyId: number) => {
      return executeApiCall<WorkOrder[]>(
        `orders/company/${companyId}`,
        'GET',
        null,
        { errorTitle: 'Error al cargar las órdenes' },
        (res) => Array.isArray(res?.data?.workOrder) ? res.data.workOrder : []
      );
    },
    [executeApiCall]
  );

  // ── Obtener órdenes asignadas al técnico ──────────────
  const getMyOrders = useCallback(
    async () => {
      return executeApiCall<WorkOrder[]>(
        'orders/my',
        'GET',
        null,
        { errorTitle: 'Error al cargar tus órdenes' },
        (res) => Array.isArray(res?.data?.workOrder) ? res.data.workOrder : []
      );
    },
    [executeApiCall]
  );

  // ── Asignar técnicos (ahora soporta array) ─────────────
  const assignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[]) => {
      return executeApiCall<WorkOrder>(
        `orders/${orderId}/assign`,
        'PATCH',
        { tecnicoIds },
        { errorTitle: 'Error al asignar técnicos' },
        (res) => res?.data?.workOrder
      );
    },
    [executeApiCall]
  );

  // ── Actualizar estado ──────────────────────────────────
  const updateStatus = useCallback(
    async (orderId: number, estado: string) => {
      return executeApiCall<WorkOrder>(
        `orders/${orderId}/status`,
        'PATCH',
        { estado },
        { errorTitle: 'Error al actualizar el estado' },
        (res) => res?.data?.workOrder
      );
    },
    [executeApiCall]
  );

  // ── Eliminar orden ─────────────────────────────────────
  const deleteOrder = useCallback(
    async (orderId: number) => {
      return executeApiCall<void>(
        `orders/delete/${orderId}`,
        'DELETE',
        null,
        { errorTitle: 'Error al eliminar la orden' }
      );
    },
    [executeApiCall]
  );

  return {
    loading,
    createOrder,
    getCompanyOrders,
    getMyOrders,
    assignTechnicians,
    updateStatus,
    deleteOrder,
  };
}
