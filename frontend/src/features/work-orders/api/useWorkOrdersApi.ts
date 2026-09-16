import { useCallback } from 'react';
import { useApiExecutor } from '@/hooks/api/useApiExecutor';
import type {
  WorkOrder,
  CreateWorkOrderPayload,
} from '../types/workOrder.types';

export function useWorkOrdersApi() {
  const { loading, executeApiCall } = useApiExecutor();

  //Crear una nueva orden 
  const createOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {
      return executeApiCall(
        'orders/create',
        'POST',
        payload,
        null,
        (res) => ({
              workOrder: res?.data?.workOrder,
              message: res?.message
        })
      );
    },
    [executeApiCall]
  );

  // Obtener todas las órdenes de la empresa
  const getCompanyOrders = useCallback(
    async (companyId: number) => {
      return executeApiCall<WorkOrder[]>(
        `orders/company/${companyId}`,
        'GET',
        null,
        { errorTitle: 'Error al cargar las órdenes' },
        (res) =>  Array.isArray(res?.data?.workOrder) ? res.data.workOrder : []
      );
    },
    [executeApiCall]
  );

  //Obtener órdenes asignadas al técnico 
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

  // Asignar técnicos (ahora soporta array)
  const assignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[]) => {
      return executeApiCall(
        `orders/${orderId}/assign`,
        'PATCH',
        { tecnicoIds },
        null,
        (res) => ({
            workOrder: res?.data?.workOrder,
            message: res?.message,
        })
      );
    },
    [executeApiCall]
  );

  //Actualizar estado 
  const updateStatus = useCallback(
    async (orderId: number, estado: string) => {
      return executeApiCall(
        `orders/${orderId}/status`,
        'PATCH',
        { estado },
        { errorTitle: 'Error al actualizar el estado' },
        (res) => ({
          workOrder: res?.data?.workOrder,
          message: res?.message
        })
      );
    },
    [executeApiCall]
  );

  //Eliminar orden 
  const deleteOrder = useCallback(
    async (orderId: number) => {
      return executeApiCall(
        `orders/delete/${orderId}`,
        'DELETE',
        null,
        null,
        (res) => ({
          message : res?.message
        })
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
