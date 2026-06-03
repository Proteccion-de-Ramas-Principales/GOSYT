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
    classes: 'bg-statusPending/20 text-statusPending border border-statusPending/40',
  },
  asignada: {
    label: 'Asignada',
    classes: 'bg-statusInProgress/20 text-statusInProgress border border-statusInProgress/40',
  },
  en_progreso: {
    label: 'En progreso',
    classes: 'bg-statusInProgress/20 text-statusInProgress border border-statusInProgress/40',
  },
  reabierta: {
    label: 'Reabierta',
    classes: 'bg-statusPending/20 text-statusPending border border-statusPending/40',
  },
  completada: {
    label: 'Completada',
    classes: 'bg-statusDone/20 text-statusDone border border-statusDone/40',
  },
  cancelada: {
    label: 'Cancelada',
    classes: 'bg-brand-error/20 text-brand-error border border-brand-error/40',
  },
};

// Mapa de prioridad para los badges
export const PRIORITY_MAP = {
  baja:  { label: 'Baja',  classes: 'bg-statusDone/20 text-statusDone' },
  media: { label: 'Media', classes: 'bg-statusPending/20 text-statusPending' },
  alta:  { label: 'Alta',  classes: 'bg-brand-error/20 text-brand-error' },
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
