import { useState } from "react";
import type { WorkOrder } from "../types/workOrder.types";
import { useAuth } from "@/contexts/AuthContexts";
import { useEmployeesQuery } from "@/features/employees/hooks/TanStack-Query/useEmployeesQuery";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Loader2, UserCheck, Crown } from "lucide-react";

export default function AssignTechnicianForm({
  order,
  onAssign,
  onCancel,
  isAssigning,
}: {
  order: WorkOrder;
  onAssign: (tecnicoIds: number[], liderId?: number | null) => Promise<void>;
  onCancel: () => void;
  isAssigning: boolean;
}) {
  // Leemos de la caché de TanStack Query, con fallback a AuthContext
  const { data: queryEmployees = [], isLoading } = useEmployeesQuery();
  const { employees: authEmployees = [] } = useAuth();

  const employees = queryEmployees.length > 0 ? queryEmployees : authEmployees;
  const tecnicos = employees.filter((e) => e.role === "tecnico" && e.isActive !== false);

  // Inicializamos con los IDs de técnicos asignados
  const [selectedIds, setSelectedIds] = useState<number[]>(
    order?.tecnicos?.map((t) => t.id) || [],
  );

  // Inicializamos el líder si la orden ya cuenta con uno
  const [liderId, setLiderId] = useState<number | null>(
    order?.liderId ?? order?.lider?.id ?? null,
  );

  const toggleTecnico = (id: number) => {
    setSelectedIds((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        // Si deseleccionamos al que era líder, reseteamos el líder
        if (liderId === id) setLiderId(null);
        return prev.filter((tid) => tid !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSetLider = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    // Si ya era líder, toggle para quitar; si no, asignar y asegurar selección
    if (liderId === id) {
      setLiderId(null);
    } else {
      setLiderId(id);
      if (!selectedIds.includes(id)) {
        setSelectedIds((prev) => [...prev, id]);
      }
    }
  };

  const handleConfirm = async () => {
    await onAssign(selectedIds, liderId);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Banner informativo de MVP-F5 */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-900 text-xs">
        <Crown size={18} className="text-amber-500 shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-amber-950">Liderazgo de Orden</span>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            Puedes designar a un <strong>Líder de Orden</strong>. El líder será el responsable de coordinar al equipo y el único técnico con permiso para marcar la orden como completada.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <p>Selecciona técnicos y designa al líder responsable:</p>
        <span className="font-semibold text-brand-dark">
          {selectedIds.length} seleccionado{selectedIds.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Lista de técnicos con checklist y selector de Líder */}
      <div className="flex flex-col gap-2 max-h-80 overflow-y-auto custom-scrollbar border border-slate-100 rounded-xl p-1.5 bg-slate-50/40">
        {isLoading && employees.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-2">
            <Loader2 size={24} className="animate-spin text-brand-accent" />
            <p className="text-xs">Cargando técnicos de la empresa...</p>
          </div>
        )}
        {!isLoading && tecnicos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-2">
            <UserCheck size={28} className="opacity-40" />
            <p className="text-xs italic">No hay técnicos registrados disponibles.</p>
          </div>
        )}
        {tecnicos.map((t) => {
          const isSelected = selectedIds.includes(t.id);
          const isLider = liderId === t.id;

          return (
            <div
              key={t.id}
              onClick={() => toggleTecnico(t.id)}
              className={`
                flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer
                ${
                  isSelected
                    ? "bg-brand/10 border-brand/40 shadow-xs"
                    : "bg-white border-slate-200/80 hover:bg-slate-50/80"
                }
              `}
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleTecnico(t.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="w-4 h-4 accent-brand rounded cursor-pointer shrink-0"
                />
                <ImageWithFallback
                  src={t.avatar ?? undefined}
                  alt={t.firstName}
                  fallbackSrc="/avatarsinperfil.jpg"
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-slate-800 truncate">
                    {t.firstName} {t.firstLastName}
                  </span>
                  <span className="text-[11px] text-slate-400 truncate">
                    {t.email}
                  </span>
                </div>
              </div>

              {/* Botón / Badge de Líder */}
              <div className="flex items-center gap-2 shrink-0">
                {isLider && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-lg">
                    <Crown size={12} className="fill-amber-500 text-amber-600" /> Líder
                  </span>
                )}
                {isSelected && (
                  <button
                    type="button"
                    onClick={(e) => handleSetLider(t.id, e)}
                    className={`
                      inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all cursor-pointer
                      ${
                        isLider
                          ? "bg-amber-500 text-white shadow-xs hover:bg-amber-600"
                          : "bg-white text-slate-600 border border-slate-200 hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50"
                      }
                    `}
                  >
                    <Crown
                      size={13}
                      className={isLider ? "fill-white text-white" : "text-amber-500"}
                    />
                    <span className="hidden sm:inline">
                      {isLider ? "Líder asignado" : "Hacer líder"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Botones de acción */}
      <div className="flex gap-2.5 justify-end pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={isAssigning}
          className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isAssigning}
          className="px-4 py-2 text-xs font-semibold text-brand-dark bg-brand-accent hover:bg-brand-accent/80 rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isAssigning ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Guardando...
            </>
          ) : (
            "Guardar cambios"
          )}
        </button>
      </div>
    </div>
  );
}
