
//  WorkOrderCard — Tarjeta de Orden de Trabajo
//  Muestra la información de cada orden incluyendo:
//    - Número, título y descripción
//    - Fecha límite con detección de vencimiento
//    - Notificaciones de la orden (badge con contador)

import { useState } from "react";
import { Bell, Calendar, ChevronDown, ChevronUp, Clock } from "lucide-react";
import WorkOrderStatusBadge, { PRIORITY_MAP } from "./WorkOrderStatusBadge";
import UserProfile from "./UserProfile";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";
import AssignedTechnicians from "./AssignedTechnicians";
import WorkOrderActions from "./WorkOrderActions";

// Props del componente
interface WorkOrderCardProps {
  order: WorkOrder;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void; // abre modal de asignación
  onSelect: (order: WorkOrder) => void; // abre detalle / chat
}

// Utilidad: formato de fecha legible en español
function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

//  WorkOrderCard — Componente principal
export default function WorkOrderCard({
  order,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
}: WorkOrderCardProps) {

  const [showNotifications, setShowNotifications] = useState(false);

  // Fallback seguro: si prioridad viene undefined del backend (ej. datos viejos),
  // usamos 'media' para no crashear. Regla: siempre defendé mapas con un default.
  const priorityConfig = PRIORITY_MAP[order.prioridad] ?? PRIORITY_MAP["media"];

  // Detectar si la orden está vencida (fechaLimite pasó y no está finalizada)
  const isOverdue =
    order.fechaLimite &&
    new Date(order.fechaLimite) < new Date() &&
    order.estado !== "completada" &&
    order.estado !== "cancelada";

  // Notificaciones simuladas — en Fase 6C se conectarán al backend real
  // TODO Fase 6C: reemplazar con notificaciones reales de materiales
  const notifications = [
    { id: 1, message: "Orden próxima a vencer", read: false },
  ].filter(() => isOverdue); // Solo muestra la notif si realmente está vencida

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <article
      className="
        glass rounded-2xl
        p-4 flex flex-col gap-3
        hover:shadow-elegant hover:-translate-y-1
        transition-all duration-300
      "
    >
      {/* HEADER: número, badges, campana */}
      <div className="flex flex-wrap items-start justify-between gap-2 ">
        {/* Número de orden en estilo monoespaciado */}
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[11px] font-mono font-medium text-brand-text tracking-wider opacity-80">
            {order.numeroOrden}
          </span>
          <h3 className="text-sm font-display font-bold text-brand-text-muted leading-tight truncate">
            {order.titulo}
          </h3>
        </div>

        {/* Badges + campana de notificaciones */}
        <div className="flex items-center gap-2 flex-wrap">
          <WorkOrderStatusBadge status={order.estado} />

          {/* Badge de prioridad */}
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-semibold ${priorityConfig.classes}`}
          >
            {priorityConfig.label}
          </span>

          {/* Campana — solo aparece si hay notificaciones */}
          {unreadCount > 0 && (
            <button
              onClick={() => setShowNotifications((v) => !v)}
              className="relative text-brand-text hover:text-brand-error transition-colors cursor-pointer"
              title="Ver notificaciones"
            >
              <Bell size={16} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-error text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* PANEL DE NOTIFICACIONES (colapsable) */}
      {showNotifications && notifications.length > 0 && (
        <div className="bg-brand-bg border border-brand-error/20 rounded-xl p-3 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold text-brand-error flex items-center gap-1">
              <Bell size={12} /> Alertas de la Orden
            </p>
            <button
              onClick={() => setShowNotifications(false)}
              className="text-brand-text hover:text-brand-text-muted cursor-pointer"
            >
              <ChevronUp size={14} />
            </button>
          </div>
          {notifications.map((n) => (
            <p
              key={n.id}
              className={`text-xs px-3 py-2 rounded-lg ${
                n.read
                  ? "text-brand-text bg-brand-card"
                  : "text-brand-error bg-brand-error/10 border border-brand-error/10 font-medium"
              }`}
            >
              ⚠️ {n.message}
            </p>
          ))}
        </div>
      )}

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
        {/* Técnicos asignados (ahora soporta múltiples */}
        <AssignedTechnicians
          order={order}
        />
      </div>

      {/* FECHA LÍMITE (si existe)  */}
      {order.fechaLimite && (
        <div
          className={`flex items-center gap-1.5 text-xs ${isOverdue ? "text-brand-error font-semibold" : "text-brand-text"}`}
        >
          {isOverdue ? <Clock size={13} /> : <Calendar size={13} />} 
          <span>
            {isOverdue ? "⚠️ Vencida: " : "Vence: "}
            {formatDate(order.fechaLimite)}
          </span>
        </div>
      )}

      {/* BOTONES DE ACCION (BASADOS EN ROL) */}
      <WorkOrderActions
        order={order}
        onStatusChange={onStatusChange}
        onDelete={onDelete}
        onAssign={onAssign}
        onSelect={onSelect}       
      />

      {/* ── MOSTRAR/OCULTAR notificaciones si campana oculta ─ */}
      {unreadCount === 0 && showNotifications && (
        <button
          onClick={() => setShowNotifications(false)}
          className="text-xs text-brand-text flex items-center gap-1 cursor-pointer"
        >
          <ChevronDown size={12} /> Cerrar notificaciones
        </button>
      )}
    </article>
  );
}
