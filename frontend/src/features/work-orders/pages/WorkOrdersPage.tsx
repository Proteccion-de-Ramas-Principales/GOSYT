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
import { ClipboardList, Calendar, Clock, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContexts";
import Modal from "@/components/common/Modal";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useWorkOrders } from "../hooks/useWorkOrders";
import { useWorkOrdersQuery } from "../hooks/TanStack-Query/useWorkOrders-Query";
import WorkHeader from "../components/WorkOrderHeader";
import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderTable from "../components/WorkOrderTable";
import WorkOrderForm from "../components/WorkOrderForm";
import WorkOrderFilters from "../components/WorkOrderFilters";
import AssignTechnicianForm from "../components/AssignTechnicianForm";
import WorkOrderStatusBadge, { WorkOrderPriorityBadge } from "../components/WorkOrderStatusBadge";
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
              <>
                {/* Skeletons de escritorio */}
                <div className="hidden lg:block bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
                  <div className="h-9 bg-slate-100/80 rounded-xl animate-pulse w-full" />
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-14 bg-slate-50 rounded-xl animate-pulse w-full"
                    />
                  ))}
                </div>

                {/* Skeletons de móvil */}
                <div className="lg:hidden flex flex-col gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-slate-100 rounded-2xl h-44 animate-pulse"
                    />
                  ))}
                </div>
              </>
            )}

            {/* Estado vacío — sin órdenes */}
            {!isLoading && ordersFiltered.length === 0 && (
              <div className="bg-white border border-slate-100 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                  <ClipboardList size={28} />
                </div>
                <p className="text-slate-700 font-semibold text-sm">
                  {totalOrders === 0
                    ? "Aún no hay órdenes de trabajo."
                    : "Ninguna orden coincide con los filtros aplicados."}
                </p>
                <p className="text-xs text-slate-400 max-w-sm">
                  {totalOrders === 0
                    ? "Comienza creando tu primera orden de trabajo para asignar tareas a tu equipo."
                    : "Intenta cambiar el término de búsqueda o limpia los filtros activos."}
                </p>
                {isOwnerOrJefe && totalOrders === 0 && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="
                      mt-2 text-xs font-semibold px-4 py-2.5 rounded-xl
                      bg-brand text-white shadow-sm
                      hover:bg-brand-light transition-all cursor-pointer
                    "
                  >
                    Crear primera orden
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
                    onSelect={(o) => setSelectedOrder(o)}
                    isUpdatingStatus={isThisOrderUpdating}
                    isDeleting={isThisOrderDeleting}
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
                      onSelect={(o) => setSelectedOrder(o)}
                      isUpdatingStatus={isThisOrderUpdating(order.id)}
                      isDeleting={isThisOrderDeleting(order.id)}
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
            onAssign={async (tecnicoIds) => {
              await handleAssign(orderToAssign.id, tecnicoIds);
              setOrderToAssign(null);
            }}
            onCancel={() => setOrderToAssign(null)}
            isAssigning={isThisOrderAssigning(orderToAssign.id)}
          />
        </Modal>
      )}

      {/* MODAL: Detalle de orden */}
      {selectedOrder && (
        <Modal
          onClose={() => setSelectedOrder(null)}
          title={`${selectedOrder.numeroOrden} — ${selectedOrder.titulo}`}
        >
          <div className="flex flex-col gap-4 text-xs sm:text-sm">
            {/* Badges de estado y prioridad */}
            <div className="flex flex-wrap items-center gap-2">
              <WorkOrderStatusBadge status={selectedOrder.estado} size="md" />
              <WorkOrderPriorityBadge priority={selectedOrder.prioridad} size="md" />
            </div>

            {/* Tarjeta de descripción */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 sm:p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Descripción
              </p>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selectedOrder.descripcion || "Sin descripción proporcionada."}
              </p>
            </div>

            {/* Grid de personas y asignaciones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Creador */}
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-white shadow-xs">
                <ImageWithFallback
                  src={selectedOrder.creadoPor?.avatar ?? undefined}
                  alt={selectedOrder.creadoPor?.firstName}
                  fallbackSrc="/avatarsinperfil.jpg"
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400 font-medium">Creado por</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                    {selectedOrder.creadoPor?.firstName} {selectedOrder.creadoPor?.firstLastName}
                  </p>
                  <p className="text-[10px] text-slate-400 capitalize">{selectedOrder.creadoPor?.role}</p>
                </div>
              </div>

              {/* Técnicos asignados */}
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-white shadow-xs">
                {selectedOrder.tecnicos && selectedOrder.tecnicos.length > 0 ? (
                  <>
                    <ImageWithFallback
                      src={selectedOrder.tecnicos[0]?.avatar ?? undefined}
                      alt={selectedOrder.tecnicos[0]?.firstName}
                      fallbackSrc="/avatarsinperfil.jpg"
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400 font-medium">
                        Técnico asignado {selectedOrder.tecnicos.length > 1 ? `(+${selectedOrder.tecnicos.length - 1})` : ""}
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                        {selectedOrder.tecnicos[0]?.firstName} {selectedOrder.tecnicos[0]?.firstLastName}
                      </p>
                      <p className="text-[10px] text-slate-400 capitalize">{selectedOrder.tecnicos[0]?.role}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                      <User size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400 font-medium">Técnico asignado</p>
                      <p className="text-xs sm:text-sm font-medium text-slate-500 italic">
                        Sin asignar
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Fechas de registro y vencimiento */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50/70 border border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-slate-400" />
                <span>Registrada: {new Date(selectedOrder.createdAt).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
              {selectedOrder.fechaLimite && (
                <div className="flex items-center gap-1.5 font-medium text-amber-700">
                  <Calendar size={14} />
                  <span>Límite: {new Date(selectedOrder.fechaLimite).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
                </div>
              )}
            </div>

            {/* Acciones del pie de modal */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              {isOwnerOrJefe && (
                <button
                  type="button"
                  onClick={() => {
                    const order = selectedOrder;
                    setSelectedOrder(null);
                    setOrderToAssign(order);
                  }}
                  className="text-xs sm:text-sm px-4 py-2 rounded-xl font-semibold bg-brand/10 text-brand-dark hover:bg-brand/20 transition-colors cursor-pointer"
                >
                  Gestionar técnicos
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-xs sm:text-sm px-4 py-2 rounded-xl font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
