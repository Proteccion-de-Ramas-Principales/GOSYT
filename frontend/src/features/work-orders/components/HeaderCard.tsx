import { useState } from "react";
import { WorkOrder } from "../types/workOrder.types";
import WorkOrderStatusBadge, { PRIORITY_MAP } from "./WorkOrderStatusBadge";
import { Bell, Calendar, ChevronUp, Clock } from "lucide-react";

// Definicion de las props del componente
interface HeaderCardProps {
  order: WorkOrder;
}

// DETECTAR SI LA ORDEN ESTA VENCIDA
const isOverdue = (order: WorkOrder) => {
  return (
    order.fechaLimite &&
    new Date(order.fechaLimite).getTime() < new Date().getTime() &&
    order.estado !== "completada" &&
    order.estado !== "cancelada"
  );
};

export default function HeaderCard({ order }: HeaderCardProps) {
  //ESTADOS
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  // CONFIGURACION DE PRIORIDADES
  const priorityConfig = PRIORITY_MAP[order.prioridad] ?? PRIORITY_MAP["media"];

  // NOTIFICACIONES SIMULADAS
  const notifications = [
    { id: 1, message: "Orden próxima a vencer", read: false },
  ].filter(() => isOverdue(order));

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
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
    </>
  );
}

// COMPONENTE PARA MOSTRAR LA FECHA LIMITE
export function DateLimit({ order }: HeaderCardProps) {

  const overdue = isOverdue(order);

  const formatDate = (date: string | null) => {
    if(!date) return null;
    return new Date(date).toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    })
  }

  return (
    <div
      className={`flex items-center gap-1.5 text-xs ${overdue ? "text-brand-error font-semibold" : "text-brand-text"}`}
    >
      {overdue ? <Clock size={13} /> : <Calendar size={13} />}
      <span>
        {overdue ? "⚠️ Vencida: " : "Vence: "}
        {formatDate(order.fechaLimite)}
      </span>
    </div>
  );
}
