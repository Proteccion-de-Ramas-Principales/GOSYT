// ─────────────────────────────────────────────────────────
//  WorkOrderStatusBadge — Badge de estado de la orden
//
//  Componente reutilizable que muestra el estado actual
//  de la orden con el color y etiqueta correspondiente.
//
//  Usa los colores del tailwind.config.cjs de GOSYT:
//    statusPending    → amarillo  (pendiente, reabierta)
//    statusInProgress → azul      (asignada, en_progreso)
//    statusDone       → verde     (completada)
//    brand-error      → rojo      (cancelada)
// ─────────────────────────────────────────────────────────

import type { WorkOrderStatus } from '../types/workOrder.types';

interface WorkOrderStatusBadgeProps {
  status: WorkOrderStatus;
  // size: 'sm' para usar dentro de la tarjeta, 'md' para títulos
  size?: 'sm' | 'md';
}

// Mapa de estado → estilos Tailwind (clases de GOSYT)
const STATUS_MAP: Record<
  WorkOrderStatus,
  { label: string; classes: string }
> = {
  pendiente: {
    label: 'Pendiente',
    classes: 'bg-warning/20 text-warning border border-warning/40',
  },
  asignada: {
    label: 'Asignada',
    classes: 'bg-info/20 text-info border border-info/40',
  },
  en_progreso: {
    label: 'En progreso',
    classes: 'bg-info/20 text-info border border-info/40',
  },
  reabierta: {
    label: 'Reabierta',
    classes: 'bg-warning/20 text-warning border border-warning/40',
  },
  completada: {
    label: 'Completada',
    classes: 'bg-success/20 text-success border border-success/40',
  },
  cancelada: {
    label: 'Cancelada',
    classes: 'bg-error/20 text-error border border-error/40',
  },
};

// Mapa de prioridad para los badges
export const PRIORITY_MAP = {
  baja:  { label: 'Baja',  classes: 'bg-success/20 text-success border border-success/40' },
  media: { label: 'Media', classes: 'bg-warning/20 text-warning border border-warning/40' },
  alta:  { label: 'Alta',  classes: 'bg-error/20 text-error border border-error/40' },
} as const;

export default function WorkOrderStatusBadge({
  status,
  size = 'sm',
}: WorkOrderStatusBadgeProps) {
  // Fallback: si el backend envía un estado no mapeado, mostramos 'pendiente'
  // para no crashear. Útil con datos viejos o migraciones parciales.
  const config = STATUS_MAP[status] ?? STATUS_MAP['pendiente'];
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <span
      className={`
        inline-flex items-center gap-1
        px-2 py-0.5 rounded-full font-semibold
        ${textSize} ${config.classes}
      `}
    >
      {/* Punto indicador de estado */}
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {config.label}
    </span>
  );
}
