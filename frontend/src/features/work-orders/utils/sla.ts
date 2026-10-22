/**
 * sla.ts — Utilidad frontend para el cálculo y categorización de SLA en Órdenes de Trabajo.
 * 
 * Permite renderizar badges preventivos y críticos para alertar a jefes y técnicos
 * sobre órdenes por vencer o vencidas:
 * - Si una orden tiene plazo para el mismo día: indica "Vence en Xh" y NO "Vencida".
 * - Solo se considera "Vencida" si el día programado de terminación ya finalizó.
 */

export type SlaStatus = 'en_tiempo' | 'por_vencer' | 'vencida' | 'completada' | 'sin_limite';

export interface SlaInfo {
  status: SlaStatus;
  hoursRemaining: number | null;
  isOverdue: boolean;
  isDueSoon: boolean;
  label: string;
}

/**
 * Normaliza la fecha límite considerando que cuando se selecciona una fecha
 * sin hora (ej: "YYYY-MM-DD" o con hora 00:00:00), el plazo cubre todo el día
 * programado de terminación (hasta las 23:59:59.999).
 */
export function normalizeLimitDate(fechaLimite: string | Date): Date {
  if (fechaLimite instanceof Date) {
    return new Date(fechaLimite.getTime());
  }

  const str = String(fechaLimite).trim();

  // Formato fecha simple "YYYY-MM-DD"
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [year, month, day] = str.split('-').map(Number);
    return new Date(year, month - 1, day, 23, 59, 59, 999);
  }

  const parsed = new Date(str);
  // Si viene en formato ISO con hora en cero (00:00:00), representa el día completo
  if (!isNaN(parsed.getTime()) && (str.includes('T00:00:00') || (parsed.getUTCHours() === 0 && parsed.getUTCMinutes() === 0 && parsed.getUTCSeconds() === 0))) {
    const year = parsed.getFullYear();
    const month = parsed.getMonth();
    const day = parsed.getDate();
    return new Date(year, month, day, 23, 59, 59, 999);
  }

  return parsed;
}

export function getOrderSla(
  fechaLimite: string | Date | null | undefined,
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

  const limitDate = normalizeLimitDate(fechaLimite);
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

  // 1. Vencida: El día programado de terminación ya finalizó por completo en el pasado
  if (diffMs < 0) {
    const absHours = Math.abs(hoursRemaining);
    const days = Math.max(1, Math.floor(absHours / 24));
    return {
      status: 'vencida',
      hoursRemaining,
      isOverdue: true,
      isDueSoon: false,
      label: `Vencida hace ${days}d`,
    };
  }

  // 2. Por vencer: Plazo para el mismo día o dentro de las próximas 24 horas
  if (hoursRemaining <= 24) {
    const displayHours = Math.max(1, hoursRemaining);
    return {
      status: 'por_vencer',
      hoursRemaining: displayHours,
      isOverdue: false,
      isDueSoon: true,
      label: displayHours <= 1 ? 'Vence en < 1h' : `Vence en ${displayHours}h`,
    };
  }

  // 3. En tiempo: Más de 24 horas restantes
  const daysRemaining = Math.floor(hoursRemaining / 24);
  return {
    status: 'en_tiempo',
    hoursRemaining,
    isOverdue: false,
    isDueSoon: false,
    label: `${daysRemaining}d restantes`,
  };
}
