//  WorkOrdersPage — Página Principal de Órdenes de Trabajo
//
//  Arquitectura:
//    - Usa useWorkOrders() para todo el estado y acciones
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
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useWorkOrders } from "../hooks/useWorkOrders";
import WorkHeader from "../components/WorkOrderHeader";
import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderForm from "../components/WorkOrderForm";
import WorkOrderFilters from "../components/WorkOrderFilters";
import type { WorkOrder } from "../types/workOrder.types";

export default function WorkOrdersPage() {
  const { user } = useAuth();
  const {
    orders,
    total,
    loading,
    filterStatus,
    filterPriority,
    setFilterStatus,
    setFilterPriority,
    showCreateModal,
    setShowCreateModal,
    selectedOrder,
    setSelectedOrder,
    handleCreateOrder,
    handleAssign,
    handleUpdateStatus,
    handleDelete,
    reloadOrders,
  } = useWorkOrders();

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  // ── Estado local: orden para asignación de técnico ────
  const [orderToAssign, setOrderToAssign] = useState<WorkOrder | null>(null);

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 min-h-screen bg-linear-to-br from-background to-muted relative overflow-hidden">
      {/* Elemento de luz de fondo */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-brand/5 rounded-full blur-3xl pointer-events-none" />
      {/* Container principal centrado */}
      <div className="w-full max-w-[1400px] mx-auto flex flex-col gap-5 relative z-10">
        {/* ── ENCABEZADO ──────────────────────────────────── */}
        <WorkHeader
          total={total}
          loading={loading}
          reloadOrders={reloadOrders}
          isOwnerOrJefe={isOwnerOrJefe}
          setShowCreateModal={setShowCreateModal}
        />
        {/* ── LAYOUT: sidebar de filtros + grid de tarjetas ─ */}
        <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar de filtros — columna en lg+, arriba en móvil */}
        <aside className="lg:w-56 xl:w-64 shrink-0 relative z-10">
          <div className="glass border border-white/50 rounded-2xl p-4 shadow-sm">
            <WorkOrderFilters
              filterStatus={filterStatus}
              filterPriority={filterPriority}
              onStatusChange={setFilterStatus}
              onPriorityChange={setFilterPriority}
              total={total}
              showing={orders.length}
            />
          </div>
        </aside>

        {/* Grid de tarjetas de órdenes */}
        <main className="flex-1 min-w-0">
          {/* Estado de carga */}
          {loading && (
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
          {!loading && orders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <ClipboardList size={40} className="text-brand-border-card" />
              <p className="text-brand-text font-medium">
                {total === 0
                  ? "Aún no hay órdenes de trabajo."
                  : "Ninguna orden coincide con los filtros."}
              </p>
              {isOwnerOrJefe && total === 0 && (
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
          {!loading && orders.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {orders.map((order) => (
                <WorkOrderCard
                  key={order.id}
                  order={order}
                  onStatusChange={handleUpdateStatus}
                  onDelete={handleDelete}
                  onAssign={(o) => setOrderToAssign(o)}
                  onSelect={(o) => setSelectedOrder(o)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
      </div>
      {/* ── MODAL: Crear nueva orden ─────────────────────── */}
      {showCreateModal && (
        <Modal onClose={() => setShowCreateModal(false)} title="Nueva Orden">
          <WorkOrderForm
            onSubmit={handleCreateOrder}
            onCancel={() => setShowCreateModal(false)}
            loading={loading}
          />
        </Modal>
      )}
      {/* ── MODAL: Asignar técnico ────────────────────────── */}
      {orderToAssign && (
        <Modal
          onClose={() => setOrderToAssign(null)}
          title={`Asignar técnico — ${orderToAssign.titulo}`}
        >
          {/* TODO Parte 4: Componente de asignación de técnico con lista de empleados */}
          <AssignTechnicianModal
            order={orderToAssign}
            onAssign={async (tecnicoIds) => {
              await handleAssign(orderToAssign.id, tecnicoIds);
              setOrderToAssign(null);
            }}
            onCancel={() => setOrderToAssign(null)}
          />
        </Modal>
      )}
      {/* ── MODAL: Detalle de orden / Chat ───────────────── */}
      {selectedOrder && (
        <Modal
          onClose={() => setSelectedOrder(null)}
          title={`${selectedOrder.numeroOrden} — ${selectedOrder.titulo}`}
        >
          {/* TODO Parte 4: Componente de detalle con chat de MongoDB */}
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

// ── Sub-componente inline: Asignación de técnico ─────────
// Componente simple para seleccionar técnico de la lista
function AssignTechnicianModal({
  order,
  onAssign,
  onCancel,
}: {
  order: WorkOrder;
  onAssign: (tecnicoIds: number[]) => Promise<void>;
  onCancel: () => void;
}) {
  const { employees } = useAuth();

  const tecnicos = employees.filter((e) => e.role === "tecnico");

  // Inicializamos con los IDs que ya tiene la orden
  const [selectedIds, setSelectedIds] = useState<number[]>(
    order.tecnicoIds || [],
  );
  const [loading, setLoading] = useState(false);

  const toggleTecnico = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id],
    );
  };

  const handleConfirm = async () => {
    setLoading(true);
    await onAssign(selectedIds);
    setLoading(false);
  };

  return (
    <div className="glass rounded-2xl border border-white/50 p-5 flex flex-col gap-4 w-full max-w-sm shadow-elegant">
      <p className="text-sm text-brand-text">
        Selecciona el técnico para esta orden:
      </p>

      {/* Lista de técnicos con checklist */}
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto custom-scrollbar">
        {tecnicos.length === 0 && (
          <p className="text-xs text-brand-text italic text-center py-4">
            No hay técnicos disponibles.
          </p>
        )}
        {tecnicos.map((t) => (
          <label
            key={t.id}
            className={`
              flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer
              ${
                selectedIds.includes(t.id)
                  ? "border-brand bg-brand/10"
                  : "border-brand-border hover:bg-brand"
              }
            `}
          >
            <input
              type="checkbox"
              className="w-4 h-4 accent-brand cursor-pointer"
              checked={selectedIds.includes(t.id)}
              onChange={() => toggleTecnico(t.id)}
            />
            <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center shrink-0">
              <ImageWithFallback
                src={t.avatar ?? undefined}
                alt={t.firstName}
                fallbackSrc="/avatarsinperfil.jpg"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-brand-text-muted truncate">
                {t.firstName} {t.firstLastName}
              </p>
              <p className="text-[10px] text-brand-text truncate">{t.email}</p>
              <p className="text-xs text-brand-text truncate ">{t.role}</p>
            </div>
          </label>
        ))}
      </div>

      {/* Botones */}
      <div className="flex gap-2 justify-end">
        <button
          onClick={onCancel}
          className="text-sm px-4 py-2 rounded-xl border border-brand-border text-brand-text hover:bg-brand-bg cursor-pointer"
        >
          Cancelar
        </button>
        <button
          onClick={handleConfirm}
          disabled={loading}
          className="text-sm px-5 py-2 rounded-xl font-semibold bg-brand text-white hover:bg-brand-light cursor-pointer disabled:opacity-50"
        >
          {loading ? "Asignando..." : "Guardar Cambios"}
        </button>
      </div>
    </div>
  );
}
