//  WorkOrderCard — Tarjeta de Orden de Trabajo
//  Muestra la información de cada orden incluyendo:
//    - Número, título y descripción
//    - Fecha límite con detección de vencimiento
//    - Notificaciones de la orden (badge con contador)

import UserProfile from "./UserProfile";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";
import AssignedTechnicians from "./AssignedTechnicians";
import WorkOrderActions from "./WorkOrderActions";
import HeaderCard, { DateLimit } from "./HeaderCard";

// Props del componente
interface WorkOrderCardProps {
  order: WorkOrder;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void; // abre modal de asignación
  onSelect: (order: WorkOrder) => void; // abre detalle / chat
  isUpdateStatusPending: boolean;
  isDeleting: boolean;
}

//  WorkOrderCard — Componente principal
export default function WorkOrderCard({
  order,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
  isUpdateStatusPending,
  isDeleting

}: WorkOrderCardProps) {
  return (
    <article
      className="
        bg-brand-card shadow-sm border border-gray-100 rounded-2xl
        p-4 flex flex-col gap-3
        hover:shadow-elegant hover:-translate-y-1
        transition-all duration-300
      "
    >
      {/* HEADER: numero, badges y campana */}
      <HeaderCard order={order} />

      {/* DESCRIPCIÓN (máx 2 líneas) */}
      <p className="text-xs text-brand-text line-clamp-2 leading-relaxed">
        {order.descripcion}
      </p>

      {/*  PERFILES: creador y técnicos */}
      <div className="flex flex-wrap gap-4 py-2.5 border-y border-brand-border/50">
        {/* Quien creó la orden (jefe/owner) */}
        <UserProfile
          avatar={order.creadoPor?.avatar}
          name={`${order.creadoPor?.firstName ?? ""} ${order.creadoPor?.firstLastName ?? ""}`}
          role={order.creadoPor?.role}
          label="Creado por"
        />
        {/* Técnicos asignados (ahora soporta múltiples) */}
        <AssignedTechnicians order={order} />
      </div>

      {/* FECHA LÍMITE (si existe)  */}
      {order.fechaLimite && (
        <DateLimit order={order} />
      )}

      {/* BOTONES DE ACCION (BASADOS EN ROL) */}
      <WorkOrderActions
        order={order}
        onStatusChange={onStatusChange}
        onDelete={onDelete}
        onAssign={onAssign}
        onSelect={onSelect}
        isUpdateStatusPending={isUpdateStatusPending}
        isDeleting={isDeleting}       
      />
    </article>
  );
}
