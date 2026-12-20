import { useState } from "react";
import { Search, RotateCcw, SlidersHorizontal, ChevronDown, X } from "lucide-react";
import type { WorkOrderStatus } from "../types/workOrder.types";

interface WorkOrderFiltersProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  filterStatus: WorkOrderStatus | null;
  filterPriority: "baja" | "media" | "alta" | null;
  onStatusChange: (status: WorkOrderStatus | null) => void;
  onPriorityChange: (priority: "baja" | "media" | "alta" | null) => void;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  total: number;
  showing: number;
}

export default function WorkOrderFilters({
  searchQuery = "",
  onSearchChange,
  filterStatus,
  filterPriority,
  onStatusChange,
  onPriorityChange,
  onResetFilters,
  hasActiveFilters = false,
  total,
  showing,
}: WorkOrderFiltersProps) {
  const [isMobileSecondaryOpen, setIsMobileSecondaryOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* ── BARRA EN ESCRITORIO (lg+): Buscador + Select Estado + Chips Prioridad + Limpiar */}
      <div className="hidden lg:flex items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs">
        {/* Buscador de texto */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Buscar por orden o descripción..."
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 text-xs font-medium pl-9 pr-8 py-2 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-accent/50 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              title="Borrar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filtro por Estado (Dropdown) */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Estado</span>
          <div className="relative">
            <select
              value={filterStatus || ""}
              onChange={(e) =>
                onStatusChange(e.target.value ? (e.target.value as WorkOrderStatus) : null)
              }
              className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-2 pl-3 pr-8 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-accent/50 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="asignada">Sin asignar</option>
              <option value="en_progreso">En progreso</option>
              <option value="reabierta">Reabierta</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Filtro por Prioridad (Chips con puntos de color) */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Prioridad</span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Filtrar por nivel de prioridad">
            {/* Chip Alta */}
            <button
              type="button"
              onClick={() => onPriorityChange(filterPriority === "alta" ? null : "alta")}
              aria-pressed={filterPriority === "alta"}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                filterPriority === "alta"
                  ? "bg-rose-50 border-rose-300 text-rose-700 shadow-xs ring-2 ring-rose-200 font-semibold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Alta</span>
            </button>

            {/* Chip Media */}
            <button
              type="button"
              onClick={() => onPriorityChange(filterPriority === "media" ? null : "media")}
              aria-pressed={filterPriority === "media"}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                filterPriority === "media"
                  ? "bg-amber-50 border-amber-300 text-amber-700 shadow-xs ring-2 ring-amber-200 font-semibold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Media</span>
            </button>

            {/* Chip Baja */}
            <button
              type="button"
              onClick={() => onPriorityChange(filterPriority === "baja" ? null : "baja")}
              aria-pressed={filterPriority === "baja"}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                filterPriority === "baja"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-xs ring-2 ring-emerald-200 font-semibold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Baja</span>
            </button>
          </div>
        </div>

        {/* Botón Limpiar Filtros */}
        <button
          type="button"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
          className={`flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ml-auto rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
            hasActiveFilters
              ? "text-brand-accent hover:text-brand-accent/80 hover:underline"
              : "text-slate-400 opacity-50 cursor-not-allowed"
          }`}
          title="Restablecer filtros"
          aria-label="Restablecer todos los filtros aplicados"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpiar filtros</span>
        </button>
      </div>

      {/* ── BARRA EN MÓVIL (< lg): Buscador a ancho completo + Chips + Toggle avanzado */}
      <div className="flex flex-col gap-2.5 lg:hidden">
        {/* Buscador móvil */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Buscar por orden o descripción..."
            className="w-full bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs font-medium pl-9 pr-9 py-2.5 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-accent/50 shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Fila de chips deslizables */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5" role="group" aria-label="Filtros rápidos de prioridad">
          {/* Chip Todos */}
          <button
            type="button"
            onClick={() => {
              onPriorityChange(null);
              onStatusChange(null);
            }}
            aria-pressed={!filterPriority && !filterStatus}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              !filterPriority && !filterStatus
                ? "bg-brand-accent text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            Todos
          </button>

          {/* Chip Alta */}
          <button
            type="button"
            onClick={() => onPriorityChange(filterPriority === "alta" ? null : "alta")}
            aria-pressed={filterPriority === "alta"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              filterPriority === "alta"
                ? "bg-rose-50 border-rose-300 text-rose-700 ring-2 ring-rose-200 font-semibold"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Alta</span>
          </button>

          {/* Chip Media */}
          <button
            type="button"
            onClick={() => onPriorityChange(filterPriority === "media" ? null : "media")}
            aria-pressed={filterPriority === "media"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              filterPriority === "media"
                ? "bg-amber-50 border-amber-300 text-amber-700 ring-2 ring-amber-200 font-semibold"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Media</span>
          </button>

          {/* Chip Baja */}
          <button
            type="button"
            onClick={() => onPriorityChange(filterPriority === "baja" ? null : "baja")}
            aria-pressed={filterPriority === "baja"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              filterPriority === "baja"
                ? "bg-emerald-50 border-emerald-300 text-emerald-700 ring-2 ring-emerald-200 font-semibold"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Baja</span>
          </button>

          {/* Botón de panel secundario de Estado */}
          <button
            type="button"
            onClick={() => setIsMobileSecondaryOpen(!isMobileSecondaryOpen)}
            className={`p-2 rounded-xl border shrink-0 transition-colors ml-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              isMobileSecondaryOpen || filterStatus
                ? "bg-brand-accent/15 border-brand-accent text-brand-accent"
                : "bg-white border-slate-200 text-slate-600"
            }`}
            title="Filtro por estado"
            aria-label="Filtro por estado"
            aria-expanded={isMobileSecondaryOpen}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Panel secundario móvil desplegable */}
        {isMobileSecondaryOpen && (
          <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Filtrar por Estado</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-[11px] font-semibold text-brand-accent hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Todos", val: null },
                { label: "Pendiente", val: "pendiente" },
                { label: "En progreso", val: "en_progreso" },
                { label: "Sin asignar", val: "asignada" },
                { label: "Reabierta", val: "reabierta" },
                { label: "Completada", val: "completada" },
                { label: "Cancelada", val: "cancelada" },
              ].map((opt) => (
                <button
                  key={String(opt.val)}
                  type="button"
                  onClick={() => onStatusChange(opt.val as WorkOrderStatus | null)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer border ${
                    filterStatus === opt.val
                      ? "bg-brand-accent text-white border-brand-accent font-semibold"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contador de resultados */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-slate-500">
          Mostrando <span className="font-semibold text-slate-700">{showing}</span> de{" "}
          <span className="font-semibold text-slate-700">{total}</span> órdenes
        </p>
      </div>
    </div>
  );
}
