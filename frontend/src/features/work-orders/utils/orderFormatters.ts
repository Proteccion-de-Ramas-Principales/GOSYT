import { WorkOrder } from "../types/workOrder.types";
import { getOrderSla } from "./sla";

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
 * Determina si una orden está vencida respecto a su fecha límite
 * Utiliza el cálculo unificado de SLA para respetar fechas sin hora y zona horaria local.
 */
export function isOrderOverdue(order: WorkOrder): boolean {
  if (!order.fechaLimite) return false;
  return getOrderSla(order.fechaLimite, order.estado).isOverdue;
}
