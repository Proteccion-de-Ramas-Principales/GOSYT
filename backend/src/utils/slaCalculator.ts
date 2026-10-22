/**
 * slaCalculator.ts — Utilidad de cálculo de SLA y vencimiento de órdenes
 * 
 * Determina el estado de cumplimiento del tiempo límite de una orden de trabajo:
 * - 'completada': La orden ya finalizó o fue cancelada.
 * - 'sin_limite': No se especificó fecha límite.
 * - 'vencida': La fecha límite expiró y la orden sigue abierta.
 * - 'por_vencer': Faltan menos de 24 horas para expirar (alerta preventiva).
 * - 'en_tiempo': Más de 24 horas disponibles.
 */

export type SlaStatus = 'en_tiempo' | 'por_vencer' | 'vencida' | 'completada' | 'sin_limite';

export interface SlaInfo {
    status: SlaStatus;
    hoursRemaining: number | null;
    isOverdue: boolean;
    isDueSoon: boolean;
    label: string;
}

export function calculateOrderSla(
    fechaLimite: string | Date | null | undefined,
    estado?: string,
    currentDate: Date = new Date()
): SlaInfo {
    // 1. Estados cerrados
    if (estado === 'completada' || estado === 'cancelada') {
        return {
            status: 'completada',
            hoursRemaining: null,
            isOverdue: false,
            isDueSoon: false,
            label: estado === 'completada' ? 'Completada' : 'Cancelada',
        };
    }

    // 2. Sin fecha límite
    if (!fechaLimite) {
        return {
            status: 'sin_limite',
            hoursRemaining: null,
            isOverdue: false,
            isDueSoon: false,
            label: 'Sin fecha límite',
        };
    }

    const limit = new Date(fechaLimite);
    if (isNaN(limit.getTime())) {
        return {
            status: 'sin_limite',
            hoursRemaining: null,
            isOverdue: false,
            isDueSoon: false,
            label: 'Fecha inválida',
        };
    }

    const diffMs = limit.getTime() - currentDate.getTime();
    const hoursRemaining = Math.round(diffMs / (1000 * 60 * 60));

    // 3. Vencida (Overdue)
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

    // 4. Por vencer (< 24 horas)
    if (hoursRemaining <= 24) {
        return {
            status: 'por_vencer',
            hoursRemaining,
            isOverdue: false,
            isDueSoon: true,
            label: hoursRemaining <= 1 ? 'Vence en < 1h' : `Vence en ${hoursRemaining}h`,
        };
    }

    // 5. En tiempo
    const daysRemaining = Math.floor(hoursRemaining / 24);
    return {
        status: 'en_tiempo',
        hoursRemaining,
        isOverdue: false,
        isDueSoon: false,
        label: `${daysRemaining}d restantes`,
    };
}
