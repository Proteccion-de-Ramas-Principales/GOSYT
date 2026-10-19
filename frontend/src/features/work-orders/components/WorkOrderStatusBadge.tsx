
//  WorkOrderStatusBadge & WorkOrderPriorityBadge
//
//  Badges redondeados tipo píldora con punto indicador (●)
//  Fieles a la identidad visual y al diseño de referencia GOSYT.

import type { WorkOrderStatus, WorkOrderPriority } from '../types/workOrder.types';

interface WorkOrderStatusBadgeProps {
  status: WorkOrderStatus;
  size?: 'sm' | 'md';
}

interface WorkOrderPriorityBadgeProps {
  priority: WorkOrderPriority;
  size?: 'sm' | 'md';
}

// Mapa de estado → estilos visuales con punto de color
export const STATUS_MAP: Record<
  WorkOrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pendiente: {
    label: 'Pendiente',
    badgeClass: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    dotClass: 'bg-rose-500',
  },
  asignada: {
    label: 'Asignada',
    badgeClass: 'bg-sky-50 text-sky-600 border border-sky-200/70',
    dotClass: 'bg-sky-500',
  },
  en_progreso: {
    label: 'En progreso',
    badgeClass: 'bg-sky-50 text-sky-600 border border-sky-200/70',
    dotClass: 'bg-sky-500',
  },
  reabierta: {
    label: 'Reabierta',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/70',
    dotClass: 'bg-amber-500',
  },
  completada: {
    label: 'Completada',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  },
  cancelada: {
    label: 'Cancelada',
    badgeClass: 'bg-slate-100 text-slate-600 border border-slate-200/70',
    dotClass: 'bg-slate-400',
  },
};

// Mapa de prioridad → estilos visuales con punto de color
export const PRIORITY_MAP: Record<
  WorkOrderPriority,
  { label: string; classes: string; badgeClass: string; dotClass: string }
> = {
  alta: {
    label: 'Alta',
    classes: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    badgeClass: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    dotClass: 'bg-rose-500',
  },
  media: {
    label: 'Media',
    classes: 'bg-amber-50 text-amber-700 border border-amber-200/70',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/70',
    dotClass: 'bg-amber-500',
  },
  baja: {
    label: 'Baja',
    classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  },
};

export default function WorkOrderStatusBadge({
  status,
  size = 'sm',
}: WorkOrderStatusBadgeProps) {
  const config = STATUS_MAP[status] ?? STATUS_MAP['pendiente'];
  const textSize = size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full font-medium shrink-0
        ${textSize} ${config.badgeClass}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span>{config.label}</span>
    </span>
  );
}

export function WorkOrderPriorityBadge({
  priority,
  size = 'sm',
}: WorkOrderPriorityBadgeProps) {
  const config = PRIORITY_MAP[priority] ?? PRIORITY_MAP['media'];
  const textSize = size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full font-medium shrink-0
        ${textSize} ${config.badgeClass}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span>{config.label}</span>
    </span>
  );
}
