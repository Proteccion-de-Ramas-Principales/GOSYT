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

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { useAuth } from "@/contexts/AuthContexts";
import Modal from "@/components/common/Modal";
import { useWorkOrders } from "../hooks/useWorkOrders";
import { useWorkOrdersQuery } from "../hooks/TanStack-Query/useWorkOrders-Query";
import WorkHeader from "../components/WorkOrderHeader";
import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderForm from "../components/WorkOrderForm";
import WorkOrderFilters from "../components/WorkOrderFilters";
import AssignTechnicianForm from "../components/AssignTechnicianForm";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

export default function WorkOrdersPage() {
  const { user } = useAuth();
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
    (o: WorkOrder) => o.estado === "pendiente" || o.estado === "reabierta"
  ).length;
  const inProgressCount = orders.filter(
    (o: WorkOrder) => o.estado === "en_progreso" || o.estado === "asignada"
  ).length;
  const completedCount = orders.filter(
    (o: WorkOrder) => o.estado === "completada"
  ).length;

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStatus(null);
    setFilterPriority(null);
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() || filterStatus !== null || filterPriority !== null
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
            {/* Estado de carga */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {/* Skeletons de carga — 6 placeholders */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="glass border border-white/50 rounded-2xl h-52 animate-pulse"
                  />
                ))}
              </div>
            )}

            {/* Estado vacío — sin órdenes */}
            {!isLoading && ordersFiltered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <ClipboardList size={40} className="text-brand-border-card" />
                <p className="text-brand-text font-medium">
                  {totalOrders === 0
                    ? "Aún no hay órdenes de trabajo."
                    : "Ninguna orden coincide con los filtros."}
                </p>
                {isOwnerOrJefe && totalOrders === 0 && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="
                    text-sm px-4 py-2 rounded-xl
                    bg-brand text-white
                    hover:bg-brand-light transition-colors cursor-pointer
                  "
                  >
                    Crear primera orden
                  </button>
                )}
              </div>
            )}

            {/* Grid de tarjetas */}
            {!isLoading && ordersFiltered.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {ordersFiltered.map((order: WorkOrder) => (
                  <WorkOrderCard
                    key={order.id}
                    order={order}
                    onStatusChange={handleUpdateStatus}
                    onDelete={handleDelete}
                    onAssign={(o) => setOrderToAssign(o)}
                    onSelect={(o) => setSelectedOrder(o)}
                    isUpdatingStatus={isThisOrderUpdating(order.id)}
                    isDeleting={isThisOrderDeleting(order.id)}
                  />
                ))}
              </div>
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
            onAssign={async (tecnicoIds) => {
              await handleAssign(orderToAssign.id, tecnicoIds);
              setOrderToAssign(null);
            }}
            onCancel={() => setOrderToAssign(null)}
            isAssigning={isThisOrderAssigning(orderToAssign.id)}
          />
        </Modal>
      )}

      {/* MODAL: Detalle de orden / Chat*/}
      {selectedOrder && (
        <Modal
          onClose={() => setSelectedOrder(null)}
          title={`${selectedOrder.numeroOrden} — ${selectedOrder.titulo}`}
        >
          {/* Componente de detalle con chat de MongoDB */}
          <div className="glass rounded-xl p-5 text-brand-text-muted border border-white/50 shadow-inner">
            <p className="text-sm font-semibold mb-2">Estado actual:</p>
            <p className="text-sm">{selectedOrder.estado}</p>
            <p className="text-sm font-semibold mt-3 mb-1">Descripción:</p>
            <p className="text-sm text-brand-text">
              {selectedOrder.descripcion}
            </p>
            <p className="mt-4 text-xs text-brand-text">
              El chat en tiempo real se implementará en la Parte 4.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
