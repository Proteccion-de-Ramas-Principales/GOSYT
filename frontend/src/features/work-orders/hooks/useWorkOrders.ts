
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

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
import { useSocketCtx } from '@/contexts/SocketContext'; // Socket singleton global
import { useWorkOrdersApi } from '../api/useWorkOrdersApi';
import type {
  WorkOrder,
  CreateWorkOrderPayload,
  WorkOrderStatus,
} from '../types/workOrder.types';

export function useWorkOrders() {
  const { user, company, setNotificationCount, addNotification } = useAuth();
  const { socket } = useSocketCtx(); // ← Socket singleton, mismo para toda la app
  const api = useWorkOrdersApi();

  // ── Estado principal 
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(false);

  // ── Filtros activos (null = sin filtro)
  const [filterStatus, setFilterStatus] = useState<WorkOrderStatus | null>(null);
  const [filterPriority, setFilterPriority] = useState<'baja' | 'media' | 'alta' | null>(null);

  // ── Control de modal de crear orden
  const [showCreateModal, setShowCreateModal] = useState(false);

  // ── Orden seleccionada (para ver detalle / asignar)
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);

  //  CARGA INICIAL — diferente según el rol del usuario
  const loadOrders = useCallback(async () => {
    if (!company?.id) return;
    setLoading(true);
    try {
      let result: WorkOrder[] = [];

      if (user?.role === 'tecnico') {
        // El técnico solo carga sus propias órdenes
        const data = await api.getMyOrders();
        // Array.isArray: defensa extra por si el backend devuelve algo inesperado
        result = Array.isArray(data) ? data : [];
      } else {
        // Owner y jefe ven todas las órdenes de la empresa
        const data = await api.getCompanyOrders(company.id);
        result = Array.isArray(data) ? data : [];
      }

      setOrders(result);
    } catch (err) {
      // Si la API falla (ej: sin internet, token expirado), orders se queda vacío
      // para que el usuario vea el estado "sin órdenes" en lugar de un crash.
      console.error('Error al cargar órdenes:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }

  }, [user?.role, company?.id]); // api se excluye intencionalmente (es estable por useCallback)

  // Cargar órdenes al montar el hook
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  //  LISTENERS WEBSOCKET — actualización en tiempo real
  useEffect(() => {
    if (!socket) return;

    // Nueva orden creada → agregar al tope de la lista (solo si aplica al usuario)
    socket.on('order:created', (newOrder: WorkOrder) => {
      const isForMe = user?.role !== 'tecnico' || newOrder.tecnicos.some(t => Number(t.id) === Number(user?.id));
      if (isForMe) {
        setOrders((prev) => [newOrder, ...prev]);
      }
    });

    // Orden asignada a un técnico → reemplazar o AGREGAR a la lista
    socket.on('order:assigned', (updated: WorkOrder) => {
      setOrders((prev) => {
        const exists = prev.some(o => o.id === updated.id);
        const isForMe = user?.role !== 'tecnico' || updated.tecnicos.some(t => Number(t.id) === Number(user?.id));
        
        if (!exists && isForMe && user?.role === 'tecnico') {
          // Nueva asignación real para el técnico
          addNotification({
            id: Date.now(),
            type: 'assigned',
            title: 'Nueva Orden Asignada',
            message: `Te han asignado la orden: ${updated.titulo}`,
            fromAvatar: updated.creadoPor?.avatar,
            date: new Date().toISOString(),
            link: '/dashboard/work-orders'
          });
        }

        if (exists) {
          return prev.map((o) => (o.id === updated.id ? updated : o));
        } else if (isForMe) {
          return [updated, ...prev];
        }
        return prev;
      });
      setSelectedOrder((prev) => (prev?.id === updated.id ? updated : prev));
    });

    // Estado de una orden cambió → actualizar tarjeta
    socket.on('order:status_changed', (updated: WorkOrder) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );

      // Notificar al Jefe/Owner sobre cambios realizados por técnicos
      if (user?.role === 'owner' || user?.role === 'jefe') {
        addNotification({
          id: Date.now(),
          type: 'status',
          title: 'Cambio de Estado',
          message: `La orden ${updated.numeroOrden} cambió a ${updated.estado}`,
          fromAvatar: updated.tecnicos[0]?.avatar || '/avatarsinperfil.jpg',
          date: new Date().toISOString(),
          link: '/dashboard/work-orders'
        });
      }

      setSelectedOrder((prev) => (prev?.id === updated.id ? updated : prev));
    });

    // Limpiar listeners al desmontar para evitar memory leaks
    return () => {
      socket.off('order:created');
      socket.off('order:assigned');
      socket.off('order:status_changed');
    };
  }, [socket, setNotificationCount]);

  //  ACCIONES

  // Crear una nueva orden
  const handleCreateOrder = useCallback(
    async (payload: CreateWorkOrderPayload) => {
      const newOrder = await api.createOrder(payload);
      // El WebSocket 'order:created' ya actualiza la lista automáticamente;
      // cerramos el modal de creación
      if (newOrder) setShowCreateModal(false);
    },
    [api]
  );

  // Asignar técnicos a una orden (Múltiples)
  const handleAssignTechnicians = useCallback(
    async (orderId: number, tecnicoIds: number[]) => {
      await api.assignTechnicians(orderId, tecnicoIds);
      // El WebSocket 'order:assigned' actualizará la lista
    },
    [api]
  );

  // Cambiar estado de una orden
  const handleUpdateStatus = useCallback(
    async (orderId: number, estado: WorkOrderStatus) => {
      await api.updateStatus(orderId, estado);
      // El WebSocket 'order:status_changed' actualizará la lista
    },
    [api]
  );

  // Eliminar una orden
  const handleDelete = useCallback(
    async (orderId: number) => {
      await api.deleteOrder(orderId);
      // Remover localmente (el backend elimina, no hay evento WS para delete)
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    },
    [api]
  );

  //  ÓRDENES FILTRADAS — calculadas al momento de leer
 
  const filteredOrders = orders.filter((order) => {
    const matchStatus = filterStatus ? order.estado === filterStatus : true;
    const matchPriority = filterPriority ? order.prioridad === filterPriority : true;
    return matchStatus && matchPriority;
  });

  return {
    // Data
    orders: filteredOrders,
    total: orders.length,
    loading: loading || api.loading,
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
    reloadOrders: loadOrders,
  };
}
