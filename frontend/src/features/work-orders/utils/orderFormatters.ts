import { WorkOrder } from "../types/workOrder.types";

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
 */
export function isOrderOverdue(order: WorkOrder): boolean {
  return Boolean(
    order.fechaLimite &&
    new Date(order.fechaLimite).getTime() < Date.now() &&
    order.estado !== "completada" &&
    order.estado !== "cancelada"
  );
}
