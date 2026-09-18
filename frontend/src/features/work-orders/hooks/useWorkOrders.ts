
//  useWorkOrders — Hook de estado y lógica de negocio
//
//  Combina:
//    - useWorkOrdersApi (llamadas HTTP)
//    - Socket.io (actualizaciones en tiempo real)
//    - Estado local (lista, filtros, modales)
//
//  Pasa la lógica de rol al frontend:
//    owner/jefe → verán todas las órdenes de la empresa
//    tecnico    → verá solo sus propias órdenes
//
//  Escucha eventos WebSocket del backend:
//    'order:created'       → agregar a la lista
//    'order:assigned'      → actualizar técnico en tarjeta
//    'order:status_changed'→ actualizar estado en tarjeta
// 

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
import { useSocketCtx } from '@/contexts/SocketContext'; // Socket singleton global
import { useCreateWorkOrderMutation } from './useCreateWorkOrdersMutation';

import type {
  WorkOrder,
  CreateWorkOrderPayload,
  WorkOrderStatus,
} from '../types/workOrder.types';
import { showConfirmDialog } from '@/services/swal';
import { useAssignTechniciansMutation } from './useAssignTechniciansMutation';
import { useUpdateStatusMutation } from './useUpdateStatusMutation';
import { useDeleteWorkOrdersMutation } from './useDeleteWorkOrdersMutation';





export function useWorkOrders() {
  //Hooks
  const { user } = useAuth();

  const mutation = useCreateWorkOrderMutation();
  const isCreating = mutation.isPending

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
  const pendingDeleteId =
    mutationDelete.isPending
      ? mutationDelete.variables?.orderId
      : undefined

  const { socket } = useSocketCtx(); // ← Socket singleton, mismo para toda la app

  //Estado principal 
  const [orders, setOrders] = useState<WorkOrder[]>([]);

  //Filtros activos (null = sin filtro)
  const [filterStatus, setFilterStatus] = useState<WorkOrderStatus | null>(null);
  const [filterPriority, setFilterPriority] = useState<'baja' | 'media' | 'alta' | null>(null);

  //Control de modal de crear orden
  const [showCreateModal, setShowCreateModal] = useState(false);

  //Orden seleccionada (para ver detalle / asignar)
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);

  //referencias para evitar stale props en los efectos
  const userRef = useRef(user);


  //uso de useRef para mantener actualizado el valor de user y company
  useEffect(() => {
    userRef.current = user;
  }, [user]);




  //LISTENERS WEBSOCKET — actualización en tiempo real
  useEffect(() => {
    if (!socket) return;

    //Nueva orden creada → agregar al tope de la lista (solo si aplica al usuario)
    const handleCreateOrder = (newOrder: WorkOrder) => {

      const currentUser = userRef.current;
      const isForMe = currentUser?.role !== 'tecnico' || newOrder.tecnicos.some(t => Number(t.id) === Number(currentUser?.id));
      if (isForMe) {
        setOrders((prev) => [newOrder, ...prev]);
      }
    };

    //Orden asignada a un técnico → reemplazar o AGREGAR a la lista
    const handleAssignOrder = (data: { order: WorkOrder, actorId?: number }) => {
      const currentUser = userRef.current;
      const updated = data.order;

      setOrders((prev) => {
        const exists = prev.some(o => o.id === updated.id);
        const isForMe = currentUser?.role !== 'tecnico' || updated.tecnicos.some(t => Number(t.id) === Number(currentUser?.id));

        if (exists) {
          return prev.map((o) => (o.id === updated.id ? updated : o));
        } else if (isForMe) {
          return [updated, ...prev];
        }
        return prev;
      });
      setSelectedOrder((prev) => (prev?.id === updated.id ? updated : prev));
    };

    //Estado de una orden cambió → actualizar tarjeta
    const handleChangeStatus = (data: { order: WorkOrder, actorId?: number }) => {
      const updated = data.order;
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );

      setSelectedOrder((prev) => (prev?.id === updated.id ? updated : prev));
    };

    socket.on('order:created', handleCreateOrder);
    socket.on('order:assigned', handleAssignOrder);
    socket.on('order:status_changed', handleChangeStatus);

    //Limpiar listeners al desmontar para evitar memory leaks
    return () => {
      socket.off('order:created', handleCreateOrder);
      socket.off('order:assigned', handleAssignOrder);
      socket.off('order:status_changed', handleChangeStatus);
    };
  }, [socket]);

  //ACCIONES

  //Crear una nueva orden
  const handleCreateOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {

      const newOrder = await mutation.mutateAsync(payload);
      //El WebSocket 'order:created' ya actualiza la lista automáticamente;
      //cerramos el modal de creación
      if (newOrder) setShowCreateModal(false);
    },
    [mutation]
  );

  //Asignar técnicos a una orden (Múltiples)
  const handleAssignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[]) => {
      await mutationAssign.mutateAsync({ orderId, tecnicoIds });
      //El WebSocket 'order:assigned' actualizará la lista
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

  //ÓRDENES FILTRADAS — calculadas al momento de leer
  const filteredOrders = orders.filter((order) => {
    const matchStatus = filterStatus ? order.estado === filterStatus : true;
    const matchPriority = filterPriority ? order.prioridad === filterPriority : true;
    return matchStatus && matchPriority;
  });

  return {
    // Data
    orders: filteredOrders,
    total: orders.length,


    //isPending de Mutation
    isCreating,
    pendingAssignOrderId,
    pendingDeleteId,
    pendingUpdateOrderId,

    // Filtros
    filterStatus,
    filterPriority,
    setFilterStatus,
    setFilterPriority,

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
