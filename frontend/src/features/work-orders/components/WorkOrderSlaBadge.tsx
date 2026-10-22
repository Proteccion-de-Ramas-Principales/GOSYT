import { Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { getOrderSla, type SlaStatus } from "../utils/sla";

interface WorkOrderSlaBadgeProps {
  fechaLimite?: string | null;
  estado?: string;
  size?: "sm" | "md";
  showOnTime?: boolean; // Si es true muestra también cuando está en tiempo
}

export default function WorkOrderSlaBadge({
  fechaLimite,
  estado,
  size = "sm",
  showOnTime = false,
}: WorkOrderSlaBadgeProps) {
  const sla = getOrderSla(fechaLimite, estado);

  // No mostramos badge de SLA si está completada, cancelada o sin fecha
  if (sla.status === "completada" || sla.status === "sin_limite") {
    return null;
  }

  // Si está en tiempo y no se solicitó mostrarla explícitamente, omitimos para no saturar
  if (sla.status === "en_tiempo" && !showOnTime) {
    return null;
  }

  const sizeClasses =
    size === "sm"
      ? "text-[10px] px-2 py-0.5 gap-1"
      : "text-xs px-2.5 py-1 gap-1.5";

  const statusConfig: Record<
    SlaStatus,
    { bg: string; dot: string; icon: React.ReactNode }
  > = {
    vencida: {
      bg: "bg-rose-50 text-rose-700 border border-rose-200/90 shadow-xs",
      dot: "bg-rose-500",
      icon: <AlertCircle size={size === "sm" ? 11 : 13} className="shrink-0" />,
    },
    por_vencer: {
      bg: "bg-amber-50 text-amber-800 border border-amber-200/90 shadow-xs",
      dot: "bg-amber-500 animate-pulse",
      icon: <AlertTriangle size={size === "sm" ? 11 : 13} className="shrink-0" />,
    },
    en_tiempo: {
      bg: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
      dot: "bg-emerald-500",
      icon: <Clock size={size === "sm" ? 11 : 13} className="shrink-0" />,
    },
    completada: {
      bg: "bg-slate-50 text-slate-500 border border-slate-200",
      dot: "bg-slate-400",
      icon: <Clock size={size === "sm" ? 11 : 13} className="shrink-0" />,
    },
    sin_limite: {
      bg: "bg-slate-50 text-slate-400 border border-slate-200",
      dot: "bg-slate-300",
      icon: <Clock size={size === "sm" ? 11 : 13} className="shrink-0" />,
    },
  };

  const current = statusConfig[sla.status];

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wider shrink-0 transition-all ${current.bg} ${sizeClasses}`}
      title={`SLA: ${sla.label}`}
      role="status"
      aria-label={`SLA: ${sla.label}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      {current.icon}
      <span>{sla.label}</span>
    </span>
  );
}
