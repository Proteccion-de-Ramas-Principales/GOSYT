
//  WorkOrderCard — Tarjeta de Orden de Trabajo para Móvil
//
//  Diseñada siguiendo fielmente la columna móvil de la referencia:
//    - Identificador y título prominentes al inicio
//    - Badges de estado y prioridad visibles y compactos
//    - Bloque de técnico asignado a la izquierda y fecha a la derecha
//    - Fila de botones táctiles inferiores: "Ver detalle", "Asignar"
//      y menú contextual de tres puntos ⋮

import { Calendar, User, AlertTriangle, Crown, MessageSquare, Camera } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import WorkOrderStatusBadge, { WorkOrderPriorityBadge } from "./WorkOrderStatusBadge";
import WorkOrderSlaBadge from "./WorkOrderSlaBadge";
import WorkOrderRowActions from "./WorkOrderRowActions";
import { formatOrderDate, isOrderOverdue } from "../utils/orderFormatters";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

interface WorkOrderCardProps {
  order: WorkOrder;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void;
  onSelect: (order: WorkOrder) => void;
  isUpdatingStatus: boolean;
  isDeleting: boolean;
  unreadChatCount?: number;
  unreadEvidenceCount?: number;
}

const roleTranslations: Record<string, string> = {
  owner: "Propietario",
  jefe: "Jefe",
  tecnico: "Técnico",
};

export default function WorkOrderCard({
  order,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
  isUpdatingStatus,
  isDeleting,
  unreadChatCount = 0,
  unreadEvidenceCount = 0,
}: WorkOrderCardProps) {
  const { date, time } = formatOrderDate(order.createdAt);
  const overdue = isOrderOverdue(order);
  const liderTech = order.lider || (order.liderId ? order.tecnicos?.find((t) => t.id === order.liderId) : null);
  const displayTech = liderTech || order.tecnicos?.[0];
  const isLider = !!liderTech && displayTech?.id === liderTech.id;
  const remainingTechs = (order.tecnicos?.length || 0) - 1;

  return (
    <article
      className="
        bg-white rounded-2xl p-4
        border border-slate-100 shadow-sm
        flex flex-col gap-3
        hover:shadow-md transition-shadow
      "
    >
      {/* 1. Encabezado: # Número de orden y Título */}
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-mono font-bold text-slate-800 tracking-wide">
          {order.numeroOrden}
        </span>
        <button
          onClick={() => onSelect(order)}
          className="text-left font-bold text-slate-900 text-sm hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xs transition-colors line-clamp-1 cursor-pointer"
        >
          {order.titulo}
        </button>
        {order.descripcion && (
          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
            {order.descripcion}
          </p>
        )}
      </div>

      {/* 2. Badges de Estado, Prioridad y SLA */}
      <div className="flex items-center gap-2 flex-wrap">
        <WorkOrderStatusBadge status={order.estado} size="sm" />
        <WorkOrderPriorityBadge priority={order.prioridad} size="sm" />
        <WorkOrderSlaBadge fechaLimite={order.fechaLimite} estado={order.estado} size="sm" />
        {unreadChatCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand border border-brand/20 animate-pulse">
            <MessageSquare size={11} />
            <span>{unreadChatCount} nuevo{unreadChatCount > 1 ? "s" : ""}</span>
          </span>
        )}
        {unreadEvidenceCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
            <Camera size={11} />
            <span>{unreadEvidenceCount} evidencia{unreadEvidenceCount > 1 ? "s" : ""}</span>
          </span>
        )}
      </div>

      {/* 3. Bloque de Técnico y Fecha */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 text-xs">
        {/* Técnico asignado (prioriza al líder de orden si existe) */}
        {displayTech ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative shrink-0">
              <ImageWithFallback
                src={displayTech.avatar ?? undefined}
                alt={`${displayTech.firstName} ${displayTech.firstLastName}`}
                fallbackSrc="/avatarsinperfil.jpg"
                className={`w-7 h-7 rounded-full object-cover border ${
                  isLider ? "border-amber-400 ring-1 ring-amber-400" : "border-slate-200"
                }`}
              />
              {remainingTechs > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-brand text-white text-[9px] font-bold px-1 rounded-full leading-tight">
                  +{remainingTechs}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-xs font-semibold text-slate-800 truncate leading-tight">
                  {displayTech.firstName} {displayTech.firstLastName}
                </p>
                {isLider && (
                  <Crown size={11} className="fill-amber-500 text-amber-600 shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-slate-400 capitalize leading-none mt-0.5">
                {isLider ? "Líder de Orden" : (roleTranslations[displayTech.role ?? "tecnico"] ?? "Técnico")}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-slate-400">
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <User size={13} className="text-slate-400" />
            </div>
            <span className="text-xs italic text-slate-400">Sin asignar</span>
          </div>
        )}

        {/* Fecha */}
        <div className="flex items-center gap-1.5 text-slate-500 shrink-0 text-right">
          {overdue ? (
            <AlertTriangle size={13} className="text-rose-500 shrink-0" />
          ) : (
            <Calendar size={13} className="text-slate-400 shrink-0" />
          )}
          <div className="text-[11px] leading-tight">
            <span className={overdue ? "text-rose-600 font-semibold" : "text-slate-700"}>
              {date}
            </span>
            {time && <span className="text-slate-400 ml-1.5">{time}</span>}
          </div>
        </div>
      </div>

      {/* 4. Botones de acción inferiores */}
      <WorkOrderRowActions
        order={order}
        onSelect={onSelect}
        onAssign={onAssign}
        onStatusChange={onStatusChange}
        onDelete={onDelete}
        isUpdatingStatus={isUpdatingStatus}
        isDeleting={isDeleting}
        variant="mobile"
      />
    </article>
  );
}
