// ─────────────────────────────────────────────────────────
//  WorkOrderFilters — Filtros de lista de órdenes
//
//  Permite filtrar la lista de órdenes por:
//    - Estado (pendiente, en_progreso, completada, etc.)
//    - Prioridad (baja, media, alta)
//
//  Estilos: exclusivamente tokens brand-* de GOSYT
// ─────────────────────────────────────────────────────────

import type { WorkOrderStatus } from "../types/workOrder.types";

interface WorkOrderFiltersProps {
  filterStatus: WorkOrderStatus | null;
  filterPriority: "baja" | "media" | "alta" | null;
  onStatusChange: (status: WorkOrderStatus | null) => void;
  onPriorityChange: (priority: "baja" | "media" | "alta" | null) => void;
  total: number; // total de órdenes sin filtro
  showing: number; // cantidad visible con filtros aplicados
}

// Opciones de estado para los botones de filtro
const STATUS_OPTIONS: { value: WorkOrderStatus | null; label: string }[] = [
  { value: null, label: "Todas" },
  { value: "pendiente", label: "Pendientes" },
  { value: "asignada", label: "Sin asignar" },
  { value: "en_progreso", label: "En progreso" },
  { value: "completada", label: "Completadas" },
  { value: "cancelada", label: "Canceladas" },
];

const PRIORITY_OPTIONS: {
  value: "baja" | "media" | "alta" | null;
  label: string;
}[] = [
  { value: null, label: "Todas" },
  { value: "alta", label: "🔴 Alta" },
  { value: "media", label: "🟡 Media" },
  { value: "baja", label: "🟢 Baja" },
];

export default function WorkOrderFilters({
  filterStatus,
  filterPriority,
  onStatusChange,
  onPriorityChange,
  total,
  showing,
}: WorkOrderFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Contador de resultados */}
      <p className="text-xs text-brand-text">
        Mostrando{" "}
        <span className="font-semibold text-brand-text-muted">{showing}</span>{" "}
        de <span className="font-semibold text-brand-text-muted">{total}</span>{" "}
        órdenes
      </p>

      {/* ── Filtro por Estado ──────────────────────────── */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] text-brand-text uppercase tracking-wide font-semibold">
          Estado
        </label>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={String(opt.value)}
              onClick={() => onStatusChange(opt.value)}
              className={`
                text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer
                ${
                  filterStatus === opt.value
                    ? "bg-brand text-white"
                    : "bg-brand-bg text-brand-text hover:bg-brand-border"
                }
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Filtro por Prioridad ───────────────────────── */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] text-brand-text uppercase tracking-wide font-semibold">
          Prioridad
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PRIORITY_OPTIONS.map((opt) => (
            <button
              key={String(opt.value)}
              onClick={() => onPriorityChange(opt.value)}
              className={`
                text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer
                ${
                  filterPriority === opt.value
                    ? "bg-brand text-white"
                    : "bg-brand-bg text-brand-text hover:bg-brand-border"
                }
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
