//  WorkOrdersPage — Página Principal de Órdenes de Trabajo
//
//  Arquitectura:
//    - Usa useWorkOrders() para diferentes estados y acciones
//    - Layout responsivo: filtros en sidebar (lg+) o colapsables
//    - Grid de tarjetas: 1 col (sm), 2 col (md), 3 col (xl)
//    - Modal de creación con WorkOrderForm
//    - Detalle/chat de orden al hacer click en "Ver detalle"
//
//  Control de roles:
//    - Owner/jefe: ve todas las órdenes + botón crear + asignar
//    - Técnico: ve solo las suyas + botones de estado

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ClipboardList, FilterX, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContexts";
import { useSocketCtx } from "@/contexts/SocketContext";
import Modal from "@/components/common/Modal";
import { useWorkOrders } from "../hooks/useWorkOrders";
import { useWorkOrdersQuery } from "../hooks/TanStack-Query/useWorkOrders-Query";
import WorkHeader from "../components/WorkOrderHeader";
import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderTable from "../components/WorkOrderTable";
import WorkOrderForm from "../components/WorkOrderForm";
import WorkOrderFilters from "../components/WorkOrderFilters";
import { WorkOrderTableSkeleton, WorkOrderCardSkeleton } from "../components/WorkOrderSkeletons";
import AssignTechnicianForm from "../components/AssignTechnicianForm";
import WorkOrderDetailModal from "../components/detail/WorkOrderDetailModal";
import type { DetailTabId } from "../components/detail/OrderDetailTabs";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

export default function WorkOrdersPage() {
  const { user } = useAuth();
  const { socket } = useSocketCtx();
  const [unreadChatOrders, setUnreadChatOrders] = useState<Record<number, number>>({});
  const [unreadEvidenceOrders, setUnreadEvidenceOrders] = useState<Record<number, number>>({});
  const {
    data: orders = [],
    isFetching,
    isLoading,
    refetch,
  } = useWorkOrdersQuery();

  const {
    showCreateModal,
    setShowCreateModal,
    selectedOrder,
    setSelectedOrder,
    handleCreateOrder,
    handleAssign,
    handleUpdateStatus,
    handleDelete,

    isCreating,
    pendingAssignOrderId,
    pendingDeleteOrderId,
    pendingUpdateOrderId,
  } = useWorkOrders();

  // Escuchar alertas de mensajes nuevos para mostrar el badge en la lista de órdenes
  useEffect(() => {
    if (!socket) return;
    const handleNewMessageAlert = (data: { orderId: number; senderId: number }) => {
      if (Number(data.senderId) !== Number(user?.id)) {
        if (selectedOrder?.id !== Number(data.orderId)) {
          setUnreadChatOrders((prev) => ({
            ...prev,
            [data.orderId]: (prev[data.orderId] || 0) + 1,
          }));
        }
      }
    };

    const handleEvidenceAlert = (data: {
      orderId: number;
      actorId?: number;
      count?: number;
    }) => {
      if (Number(data.actorId) !== Number(user?.id)) {
        if (selectedOrder?.id !== Number(data.orderId)) {
          setUnreadEvidenceOrders((prev) => ({
            ...prev,
            [data.orderId]: (prev[data.orderId] || 0) + (data.count || 1),
          }));
        }
      }
    };

    socket.on("chat:new_message_alert", handleNewMessageAlert);
    socket.on("evidence:new_alert", handleEvidenceAlert);
    return () => {
      socket.off("chat:new_message_alert", handleNewMessageAlert);
      socket.off("evidence:new_alert", handleEvidenceAlert);
    };
  }, [socket, user?.id, selectedOrder?.id]);

  const handleSelectOrder = (order: WorkOrder) => {
    setUnreadChatOrders((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });
    setUnreadEvidenceOrders((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });
    setModalInitialTab("resumen");
    setSelectedOrder(order);
  };

  const activeSelectedOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return orders.find((o) => o.id === selectedOrder.id) ?? selectedOrder;
  }, [orders, selectedOrder]);

  // Detección de orden por URL (para abrir desde notificaciones o toasts)
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdFromUrl = searchParams.get("orderId");
  const tabFromUrl = searchParams.get("tab") as DetailTabId | null;
  const [modalInitialTab, setModalInitialTab] = useState<DetailTabId>("resumen");

  useEffect(() => {
    if (orderIdFromUrl) {
      const order = orders.find((o) => o.id === Number(orderIdFromUrl));
      if (order) {
        if (tabFromUrl) {
          setModalInitialTab(tabFromUrl);
        } else {
          setModalInitialTab("resumen");
        }
        setSelectedOrder(order);
        setSearchParams({}); // Limpiar URL después de abrir el modal
      } else if (!isFetching && !isLoading) {
        refetch();
      }
    }
  }, [orderIdFromUrl, tabFromUrl, orders, isFetching, isLoading, refetch, setSelectedOrder, setSearchParams]);

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  const [searchQuery, setSearchQuery] = useState("");

  //Filtros activos (null = sin filtro)
  const [filterStatus, setFilterStatus] = useState<WorkOrderStatus | null>(
    null,
  );
  const [filterPriority, setFilterPriority] = useState<
    "baja" | "media" | "alta" | null
  >(null);

  //Estado local: orden para asignación de técnico
  const [orderToAssign, setOrderToAssign] = useState<WorkOrder | null>(null);

  //Esta orden esta en estado de actuzalizarse
  const isThisOrderUpdating = (id: number) => pendingUpdateOrderId === id;
  //Esta orden esta en estado de asignarse
  const isThisOrderAssigning = (orderId: number) =>
    pendingAssignOrderId === orderId;
  //Esta orden esta en estado de eliminarse
  const isThisOrderDeleting = (orderId: number) =>
    pendingDeleteOrderId === orderId;

  const totalOrders = orders.length;
  const pendingCount = orders.filter(
    (o: WorkOrder) => o.estado === "pendiente" || o.estado === "reabierta",
  ).length;
  const inProgressCount = orders.filter(
    (o: WorkOrder) => o.estado === "en_progreso" || o.estado === "asignada",
  ).length;
  const completedCount = orders.filter(
    (o: WorkOrder) => o.estado === "completada",
  ).length;

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStatus(null);
    setFilterPriority(null);
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() || filterStatus !== null || filterPriority !== null,
  );

  //ÓRDENES FILTRADAS — calculadas al momento de leer
  const ordersFiltered: WorkOrder[] = orders.filter((order: WorkOrder) => {
    const matchStatus = filterStatus ? order.estado === filterStatus : true;
    const matchPriority = filterPriority
      ? order.prioridad === filterPriority
      : true;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch = q
      ? (order.numeroOrden && order.numeroOrden.toLowerCase().includes(q)) ||
        (order.titulo && order.titulo.toLowerCase().includes(q)) ||
        (order.descripcion && order.descripcion.toLowerCase().includes(q))
      : true;
    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="flex flex-col gap-5 p-2 sm:p-4 min-h-screen bg-transparent relative">
      {/* Container principal */}
      <div className="w-full mx-auto flex flex-col gap-5 relative z-10">
        {/* ENCABEZADO*/}
        <header>
          <WorkHeader
            total={totalOrders}
            pendingCount={pendingCount}
            inProgressCount={inProgressCount}
            completedCount={completedCount}
            isFetching={isFetching}
            reloadOrders={() => refetch()}
            isOwnerOrJefe={isOwnerOrJefe}
            setShowCreateModal={setShowCreateModal}
          />
        </header>

        {/* FILTROS Y BUSCADOR HORIZONTAL */}
        <section aria-label="Buscador y filtros">
          <WorkOrderFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterStatus={filterStatus}
            filterPriority={filterPriority}
            onStatusChange={setFilterStatus}
            onPriorityChange={setFilterPriority}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
            total={totalOrders}
            showing={ordersFiltered.length}
          />
        </section>

        {/* CONTENEDOR PRINCIPAL DE ÓRDENES */}
        <main className="w-full">
          {/* Estado de carga con Skeletons profesionales */}
          {isLoading && (
            <>
              {/* Skeletons de escritorio */}
              <div className="hidden lg:block">
                <WorkOrderTableSkeleton rows={5} />
              </div>

              {/* Skeletons de móvil */}
              <div className="lg:hidden">
                <WorkOrderCardSkeleton count={3} />
              </div>
            </>
          )}

          {/* Estado vacío — sin órdenes o sin resultados de filtros */}
          {!isLoading && ordersFiltered.length === 0 && (
            <div className="bg-white border border-slate-100 rounded-2xl p-10 sm:p-14 flex flex-col items-center justify-center gap-3 text-center shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                {hasActiveFilters ? (
                  <FilterX size={26} className="text-slate-400" />
                ) : (
                  <ClipboardList size={28} className="text-brand" />
                )}
              </div>
              <p className="text-slate-800 font-bold text-sm sm:text-base">
                {hasActiveFilters
                  ? "No se encontraron órdenes coincidentes"
                  : totalOrders === 0
                  ? "Aún no hay órdenes de trabajo"
                  : "Ninguna orden coincide con los filtros aplicados"}
              </p>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                {hasActiveFilters
                  ? "No hay órdenes que coincidan con los filtros o término de búsqueda. Prueba restablecerlos para ver todas las órdenes."
                  : totalOrders === 0
                  ? "Comienza creando tu primera orden de trabajo para asignar tareas a tu equipo."
                  : "Intenta cambiar el término de búsqueda o limpia los filtros activos."}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <FilterX size={14} />
                  <span>Limpiar filtros</span>
                </button>
              )}

              {isOwnerOrJefe && totalOrders === 0 && !hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-brand text-white shadow-sm hover:bg-brand-dark transition-all cursor-pointer active:scale-95"
                >
                  <Plus size={15} />
                  <span>Crear primera orden</span>
                </button>
              )}
            </div>
          )}

          {/* Listado de órdenes: Tabla en escritorio y Tarjetas en móvil */}
          {!isLoading && ordersFiltered.length > 0 && (
            <>
              {/* 1. Vista de escritorio (lg+) — Tabla profesional */}
              <div className="hidden lg:block">
                <WorkOrderTable
                  orders={ordersFiltered}
                  onStatusChange={handleUpdateStatus}
                  onDelete={handleDelete}
                  onAssign={(o) => setOrderToAssign(o)}
                  onSelect={handleSelectOrder}
                  isUpdatingStatus={isThisOrderUpdating}
                  isDeleting={isThisOrderDeleting}
                  unreadChatCounts={unreadChatOrders}
                  unreadEvidenceCounts={unreadEvidenceOrders}
                />
              </div>

              {/* 2. Vista móvil (<lg) — Lista de tarjetas independientes */}
              <div className="lg:hidden flex flex-col gap-3">
                {ordersFiltered.map((order: WorkOrder) => (
                  <WorkOrderCard
                    key={order.id}
                    order={order}
                    onStatusChange={handleUpdateStatus}
                    onDelete={handleDelete}
                    onAssign={(o) => setOrderToAssign(o)}
                    onSelect={handleSelectOrder}
                    isUpdatingStatus={isThisOrderUpdating(order.id)}
                    isDeleting={isThisOrderDeleting(order.id)}
                    unreadChatCount={unreadChatOrders[order.id] || 0}
                    unreadEvidenceCount={unreadEvidenceOrders[order.id] || 0}
                  />
                ))}
              </div>
            </>
          )}
        </main>
      </div>

      {/*MODAL: Crear nueva orden*/}
      {showCreateModal && (
        <Modal onClose={() => setShowCreateModal(false)} title="Nueva Orden">
          <WorkOrderForm
            onSubmit={handleCreateOrder}
            onCancel={() => setShowCreateModal(false)}
            isCreating={isCreating}
          />
        </Modal>
      )}

      {/*MODAL: Asignar técnico*/}
      {orderToAssign && (
        <Modal
          onClose={() => setOrderToAssign(null)}
          title={`Asignar técnico — ${orderToAssign.titulo}`}
        >
          {/*Componente de asignación de técnico con lista de empleados*/}
          <AssignTechnicianForm
            order={orderToAssign}
            onAssign={async (tecnicoIds, liderId) => {
              await handleAssign(orderToAssign.id, tecnicoIds, liderId);
              setOrderToAssign(null);
            }}
            onCancel={() => setOrderToAssign(null)}
            isAssigning={isThisOrderAssigning(orderToAssign.id)}
          />
        </Modal>
      )}

      {/* MODAL: Detalle de orden (Modular) */}
      <WorkOrderDetailModal
        order={activeSelectedOrder}
        onClose={() => setSelectedOrder(null)}
        initialTab={modalInitialTab}
        initialUnreadChatCount={activeSelectedOrder ? unreadChatOrders[activeSelectedOrder.id] || 0 : 0}
        onManageTechnicians={(order) => {
          setSelectedOrder(null);
          setOrderToAssign(order);
        }}
      />
    </div>
  );
}
