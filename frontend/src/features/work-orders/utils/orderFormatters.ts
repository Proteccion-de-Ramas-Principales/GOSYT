import { WorkOrder } from "../types/workOrder.types";
import { getOrderSla, normalizeLimitDate } from "./sla";

/**
 * Formatea una fecha ISO a fecha legible DD/MM/YYYY y hora HH:mm
 */
export function formatOrderDate(dateStr?: string | null): { date: string; time: string } {
  if (!dateStr) return { date: "—", time: "" };
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: "—", time: "" };

    const date = d.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const time = d.toLocaleTimeString("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    return { date, time };
  } catch {
    return { date: "—", time: "" };
  }
}

/**
 * Formatea la fecha límite de una orden a formato legible (DD/MM/YYYY)
 * Garantiza que la fecha mostrada corresponda al día programado sin desfases de zona horaria UTC.
 */
export function formatLimitDate(dateStr?: string | Date | null): string {
  if (!dateStr) return "—";
  try {
    const d = normalizeLimitDate(dateStr);
    if (isNaN(d.getTime())) return "—";

    return d.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

/**
 * Determina si una orden está vencida respecto a su fecha límite
 * Utiliza el cálculo unificado de SLA para respetar fechas sin hora y zona horaria local.
 */
export function isOrderOverdue(order: WorkOrder): boolean {
  if (!order.fechaLimite) return false;
  return getOrderSla(order.fechaLimite, order.estado).isOverdue;
}
