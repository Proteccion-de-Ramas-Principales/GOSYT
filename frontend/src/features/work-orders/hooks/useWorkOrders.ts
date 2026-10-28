//  useWorkOrders  Hook de Estado y Lógica de Negocio
import { useState, useCallback } from 'react';
import { useSocketOrders } from './TanStack-Query/useSocketOrders';
import { useCreateWorkOrderMutation } from './TanStack-Query/useCreateWorkOrdersMutation';

import type {
  WorkOrder,
  CreateWorkOrderPayload,
  WorkOrderStatus,
} from '../types/workOrder.types';
import { showConfirmDialog } from '@/services/swal';
import { useAssignTechniciansMutation } from './TanStack-Query/useAssignTechniciansMutation';
import { useUpdateStatusMutation } from './TanStack-Query/useUpdateStatusMutation';
import { useDeleteWorkOrdersMutation } from './TanStack-Query/useDeleteWorkOrdersMutation';


export function useWorkOrders() {

  useSocketOrders();

  //Hooks de Mutaciones

  const mutationCreate = useCreateWorkOrderMutation();
  const isCreating = mutationCreate.isPending

  const mutationAssign = useAssignTechniciansMutation();
  const pendingAssignOrderId =
    mutationAssign.isPending
      ? mutationAssign.variables?.orderId
      : undefined

  const mutationUpdateStatus = useUpdateStatusMutation();
  const pendingUpdateOrderId =
    mutationUpdateStatus.isPending
      ? mutationUpdateStatus.variables?.orderId
      : undefined;

  const mutationDelete = useDeleteWorkOrdersMutation();
  const pendingDeleteOrderId =
    mutationDelete.isPending
      ? mutationDelete.variables?.orderId
      : undefined

  //Control de modal de crear orden
  const [showCreateModal, setShowCreateModal] = useState(false);

  //Orden seleccionada (para ver detalle / asignar)
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);


  //ACCIONES

  //Crear una nueva orden
  const handleCreateOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {

      const newOrder = await mutationCreate.mutateAsync(payload);
      //El WebSocket 'order:created' ya actualiza la lista automáticamente;
      //cerramos el modal de creación
      if (newOrder) setShowCreateModal(false);
    },
    [mutationCreate]
  );

  // Asignar técnicos y líder a una orden (MVP-F5)
  const handleAssignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[], liderId?: number | null) => {
      await mutationAssign.mutateAsync({ orderId, tecnicoIds, liderId });
      // El WebSocket 'order:assigned' actualizará la lista
    },
    [mutationAssign]
  );

  //Cambiar estado de una orden
  const handleUpdateStatus = useCallback(
    async (orderId: number, estado: WorkOrderStatus) => {
      await mutationUpdateStatus.mutateAsync({ orderId, estado });
      //El WebSocket 'order:status_changed' actualizará la lista
    },
    [mutationUpdateStatus]
  );


  //Eliminar una orden
  const handleDelete = useCallback(
    async (orderId: number) => {
      const confirm = await showConfirmDialog('Eliminar Orden', '¿Estas seguro de eliminar la orden?');
      if (confirm.isConfirmed) {
        await mutationDelete.mutateAsync({ orderId });
      }
    },
    [mutationDelete]
  );

  return {
    //isPending de Mutation
    isCreating,
    pendingAssignOrderId,
    pendingDeleteOrderId,
    pendingUpdateOrderId,

    // Modal crear
    showCreateModal,
    setShowCreateModal,

    // Selección de orden
    selectedOrder,
    setSelectedOrder,

    // Acciones
    handleCreateOrder,
    handleAssign: handleAssignTechnicians,
    handleUpdateStatus,
    handleDelete,
  };
}
