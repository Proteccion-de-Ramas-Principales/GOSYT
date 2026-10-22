/**
 * sla.ts — Utilidad frontend para el cálculo y categorización de SLA en Órdenes de Trabajo.
 * 
 * Permite renderizar badges preventivos y críticos para alertar a jefes y técnicos
 * sobre órdenes por vencer o vencidas.
 */

export type SlaStatus = 'en_tiempo' | 'por_vencer' | 'vencida' | 'completada' | 'sin_limite';

export interface SlaInfo {
  status: SlaStatus;
  hoursRemaining: number | null;
  isOverdue: boolean;
  isDueSoon: boolean;
  label: string;
}

export function getOrderSla(
  fechaLimite: string | null | undefined,
  estado?: string,
  currentDate: Date = new Date()
): SlaInfo {
  if (estado === 'completada' || estado === 'cancelada') {
    return {
      status: 'completada',
      hoursRemaining: null,
      isOverdue: false,
      isDueSoon: false,
      label: estado === 'completada' ? 'Completada' : 'Cancelada',
    };
  }

  if (!fechaLimite) {
    return {
      status: 'sin_limite',
      hoursRemaining: null,
      isOverdue: false,
      isDueSoon: false,
      label: 'Sin fecha límite',
    };
  }

  const limitDate = new Date(fechaLimite);
  if (isNaN(limitDate.getTime())) {
    return {
      status: 'sin_limite',
      hoursRemaining: null,
      isOverdue: false,
      isDueSoon: false,
      label: 'Fecha inválida',
    };
  }

  const diffMs = limitDate.getTime() - currentDate.getTime();
  const hoursRemaining = Math.round(diffMs / (1000 * 60 * 60));

  if (diffMs < 0) {
    const absHours = Math.abs(hoursRemaining);
    const days = Math.floor(absHours / 24);
    const label = days > 0 ? `Vencida hace ${days}d` : `Vencida hace ${absHours}h`;
    return {
      status: 'vencida',
      hoursRemaining,
      isOverdue: true,
      isDueSoon: false,
      label,
    };
  }

  if (hoursRemaining <= 24) {
    return {
      status: 'por_vencer',
      hoursRemaining,
      isOverdue: false,
      isDueSoon: true,
      label: hoursRemaining <= 1 ? 'Vence en < 1h' : `Vence en ${hoursRemaining}h`,
    };
  }

  const daysRemaining = Math.floor(hoursRemaining / 24);
  return {
    status: 'en_tiempo',
    hoursRemaining,
    isOverdue: false,
    isDueSoon: false,
    label: `${daysRemaining}d restantes`,
  };
}
