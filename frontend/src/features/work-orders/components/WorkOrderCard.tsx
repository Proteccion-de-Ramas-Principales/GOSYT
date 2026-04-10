// ─────────────────────────────────────────────────────────
//  WorkOrderCard — Tarjeta de Orden de Trabajo
//
//  Muestra la información de cada orden incluyendo:
//    - Número, título y descripción
//    - Badge de estado (statusPending/InProgress/Done) y prioridad
//    - Perfil completo de quién creó: foto + nombre + cargo
//    - Perfil completo del técnico asignado: foto + nombre + cargo
//    - Fecha límite con detección de vencimiento
//    - Notificaciones de la orden (badge con contador)
//    - Botones de acción según el rol (owner/jefe/tecnico)
//
//  Responsive:
//    < sm  → columna única
//    sm+   → flex-wrap en secciones
//    lg+   → grid completo
//
//  Estilos: EXCLUSIVAMENTE tokens brand-* y status* de GOSYT
// ─────────────────────────────────────────────────────────

import { useState } from "react";
import {
  Calendar,
  User,
  Trash2,
  UserCheck,
  ArrowRight,
  Clock,
  Bell,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  XCircle,
} from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import WorkOrderStatusBadge, { PRIORITY_MAP } from "./WorkOrderStatusBadge";
import { useAuth } from "@/contexts/AuthContexts";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

// ── Props del componente ─────────────────────────────────
interface WorkOrderCardProps {
  order: WorkOrder;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void; // abre modal de asignación
  onSelect: (order: WorkOrder) => void; // abre detalle / chat
}

// ── Utilidad: formato de fecha legible en español ────────
function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ── Sub-componente: mini-perfil de usuario ───────────────
//  Muestra la foto, nombre completo y cargo del usuario
//  tanto para creadoPor como para el técnico asignado.
function UserProfile({
  avatar,
  name,
  role,
  label,
}: {
  avatar?: string | null;
  name: string;
  role?: string;
  label: string; // "Creado por" | "Técnico"
}) {
  // Traduce el role de la BD a etiqueta legible
  const roleLabel: Record<string, string> = {
    owner: "Propietario",
    jefe: "Jefe",
    tecnico: "Técnico",
  };

  return (
    <div className="flex items-center gap-2 min-w-0">
      {/* Avatar con fallback al default de GOSYT */}
      <ImageWithFallback
        src={avatar ?? undefined}
        alt={name}
        fallbackSrc="/avatarsinperfil.jpg"
        className="w-8 h-8 rounded-full object-cover shrink-0 border border-brand-border"
      />
      <div className="min-w-0">
        {/* Etiqueta de rol contextual */}
        <p className="text-[10px] text-brand-text uppercase tracking-wide leading-none mb-0.5">
          {label}
        </p>
        {/* Nombre completo — truncado si es muy largo */}
        <p className="text-xs font-semibold text-brand-text-muted truncate">
          {name}
        </p>
        {/* Cargo */}
        {role && (
          <p className="text-[10px] text-brand-text">
            {roleLabel[role] ?? role}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  WorkOrderCard — Componente principal
// ─────────────────────────────────────────────────────────
export default function WorkOrderCard({
  order,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
}: WorkOrderCardProps) {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTeamNames, setShowTeamNames] = useState(false);

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";
  const isTecnico = user?.role === "tecnico";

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
        bg-brand-card border border-brand-border rounded-2xl
        p-4 flex flex-col gap-3
        hover:shadow-md hover:border-brand-light/40
        transition-all duration-200
      "
    >
      {/* ── HEADER: número, badges, campana ───────────── */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          {/* Número de orden en estilo monoespaciado */}
          <span className="text-[11px] font-mono text-brand-text tracking-wider">
            {order.numeroOrden}
          </span>
          <h3 className="text-sm font-bold text-brand-text-muted leading-tight truncate">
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

      {/* ── PANEL DE NOTIFICACIONES (colapsable) ───────── */}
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

      {/* ── DESCRIPCIÓN (máx 2 líneas) ─────────────────── */}
      <p className="text-xs text-brand-text line-clamp-2 leading-relaxed">
        {order.descripcion}
      </p>

      {/* ── PERFILES: creador y técnicos ─────────────────── */}
      <div className="flex flex-wrap gap-4 py-2.5 border-y border-brand-border/50">
        {/* Quien creó la orden (jefe/owner) */}
        <UserProfile
          avatar={order.creadoPor?.avatar}
          name={`${order.creadoPor?.firstName ?? ""} ${order.creadoPor?.firstLastName ?? ""}`}
          role={order.creadoPor?.role}
          label="Creado por"
        />

        {/* Técnicos asignados (ahora soporta múltiples) */}
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <p className="text-[10px] text-brand-text uppercase tracking-wide leading-none">
            {order.tecnicos.length > 1 ? "Equipo Técnico" : "Técnico"}
          </p>
          {order.tecnicos.length > 0 ? (
            <div className="flex flex-col gap-2">
              <div
                className="flex -space-x-2 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setShowTeamNames(!showTeamNames)}
              >
                {order.tecnicos.map((tecnico) => (
                  <ImageWithFallback
                    key={tecnico.id}
                    src={tecnico.avatar ?? undefined}
                    alt={`${tecnico.firstName} ${tecnico.firstLastName}`}
                    fallbackSrc="/avatarsinperfil.jpg"
                    title={`${tecnico.firstName} ${tecnico.firstLastName} (${tecnico.role})`}
                    className="inline-block w-8 h-8 rounded-full ring-2 ring-brand-card object-cover shrink-0 border border-brand-border"
                  />
                ))}
                {showTeamNames ? (
                  <ChevronUp
                    size={14}
                    className="ml-2 self-center text-brand-text"
                  />
                ) : (
                  <ChevronDown
                    size={14}
                    className="ml-2 self-center text-brand-text"
                  />
                )}
              </div>

              {/* Lista desplegable de nombres y roles */}
              {showTeamNames && (
                <div className="flex flex-col gap-1 bg-brand-bg/40 p-2 rounded-lg border border-brand-border animate-in fade-in slide-in-from-top-1">
                  {order.tecnicos.map((t) => (
                    <div key={t.id} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-brand-text-muted truncate">
                        {t.firstName} {t.firstLastName}
                      </span>
                      <span className="text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded uppercase font-bold">
                        {t.role === "tecnico" ? "Téc" : t.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-bg border border-dashed border-brand-border flex items-center justify-center shrink-0">
                <User size={14} className="text-brand-text" />
              </div>
              <p className="text-xs text-brand-text italic">Sin asignar</p>
            </div>
          )}
        </div>
      </div>

      {/* ── FECHA LÍMITE (si existe) ────────────────────── */}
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

      {/* ── BOTONES DE ACCIÓN (basados en el rol) ──────── */}
      <div className="flex flex-wrap gap-2 mt-1">
        {/* Ver detalle/chat — disponible para todos */}
        <button
          onClick={() => onSelect(order)}
          className="
            flex items-center gap-1.5 text-xs font-semibold
            px-3 py-1.5 rounded-lg
            bg-brand text-white
            hover:bg-brand-light transition-colors cursor-pointer
          "
        >
          Ver detalle
          <ArrowRight size={13} />
        </button>

        {/* Asignar / Reasignar — solo owner/jefe */}
        {isOwnerOrJefe && (
          <button
            onClick={() => onAssign(order)}
            className="
              flex items-center gap-1.5 text-xs font-semibold
              px-3 py-1.5 rounded-lg
              bg-statusInProgress/15 text-statusInProgress
              border border-statusInProgress/30
              hover:bg-statusInProgress/25 transition-colors cursor-pointer
            "
          >
            <UserCheck size={13} />
            {order.tecnicos.length > 0
              ? "Gestionar Equipo"
              : "Asignar Técnicos"}
          </button>
        )}

        {/* Controles de Estado — SOLO para Técnicos asignados en el equipo */}
        {isTecnico &&
          order.tecnicos.some((t) => Number(t.id) === Number(user?.id)) && (
            <div className="flex gap-2">
              {(order.estado === "asignada" ||
                order.estado === "reabierta" ||
                (order.estado === "pendiente" &&
                  order.tecnicos.length > 0)) && (
                <button
                  onClick={() => onStatusChange(order.id, "en_progreso")}
                  className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-statusPending/15 text-statusPending
                  border border-statusPending/30
                  hover:bg-statusPending/25 transition-colors cursor-pointer
                "
                >
                  Iniciar
                </button>
              )}

              {order.estado === "en_progreso" && (
                <button
                  onClick={() => onStatusChange(order.id, "completada")}
                  className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-statusDone/15 text-statusDone
                  border border-statusDone/30
                  hover:bg-statusDone/25 transition-colors cursor-pointer
                "
                >
                  Completar
                </button>
              )}
            </div>
          )}

        {/* El Jefe NO cambia estados directamente de 'progreso', pero sí puede Cancelar / Reabrir */}
        {isOwnerOrJefe && (
          <div className="flex gap-2">
            {/* Botón Reabrir: si está completada o cancelada */}
            {(order.estado === "completada" ||
              order.estado === "cancelada") && (
              <button
                onClick={() => onStatusChange(order.id, "reabierta")}
                className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-brand-bg text-brand-text-muted
                  border border-brand-border
                  hover:bg-brand-light/10 transition-colors cursor-pointer
                "
              >
                <RotateCcw size={13} />
                Reabrir
              </button>
            )}

            {/* Botón Cancelar: si NO está finalizada ni ya cancelada */}
            {order.estado !== "completada" && order.estado !== "cancelada" && (
              <button
                onClick={() => onStatusChange(order.id, "cancelada")}
                className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-brand-error/10 text-brand-error
                  border border-brand-error/20
                  hover:bg-brand-error/20 transition-colors cursor-pointer
                "
              >
                <XCircle size={13} />
                Cancelar
              </button>
            )}
          </div>
        )}

        {isOwnerOrJefe && order.estado === "completada" && (
          <span className="text-[10px] text-statusDone font-medium self-center bg-statusDone/10 px-2 py-0.5 rounded italic">
            Trabajo finalizado
          </span>
        )}

        {/* Eliminar — solo owner/jefe, alineado a la derecha */}
        {isOwnerOrJefe && (
          <button
            onClick={() => onDelete(order.id)}
            title="Eliminar orden"
            className="
              ml-auto flex items-center gap-1 text-xs
              px-2.5 py-1.5 rounded-lg
              text-brand-error hover:bg-brand-error/10
              transition-colors cursor-pointer
            "
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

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
