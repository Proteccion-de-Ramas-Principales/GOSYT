import { useState } from "react";
import type { WorkOrder } from "../types/workOrder.types";
import { useAuth } from "@/contexts/AuthContexts";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Loader2, UserCheck } from "lucide-react";

export default function AssignTechnicianForm({
  order,
  onAssign,
  onCancel,
  isAssigning,
}: {
  order: WorkOrder;
  onAssign: (tecnicoIds: number[]) => Promise<void>;
  onCancel: () => void;
  isAssigning: boolean;
}) {
  const { employees } = useAuth();

  const tecnicos = employees.filter((e) => e.role === "tecnico");

  // Inicializamos con los IDs que ya tiene la orden
  const [selectedIds, setSelectedIds] = useState<number[]>(
    order?.tecnicos?.map((t) => t.id) || [],
  );

  const toggleTecnico = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id],
    );
  };

  const handleConfirm = async () => {
    await onAssign(selectedIds);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <p>Selecciona uno o más técnicos del equipo:</p>
        <span className="font-semibold text-brand-dark">
          {selectedIds.length} seleccionado{selectedIds.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Lista de técnicos con checklist */}
      <div className="flex flex-col gap-2 max-h-72 overflow-y-auto custom-scrollbar border border-slate-100 rounded-xl p-1.5 bg-slate-50/40">
        {tecnicos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-2">
            <UserCheck size={28} className="opacity-40" />
            <p className="text-xs italic">No hay técnicos registrados disponibles.</p>
          </div>
        )}
        {tecnicos.map((t) => {
          const isSelected = selectedIds.includes(t.id);
          return (
            <label
              key={t.id}
              className={`
                flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer
                ${
                  isSelected
                    ? "border-brand/40 bg-brand/10 shadow-xs"
                    : "border-slate-200/80 bg-white hover:bg-slate-50 hover:border-slate-300"
                }
              `}
            >
              <input
                type="checkbox"
                className="w-4 h-4 accent-brand cursor-pointer rounded"
                checked={isSelected}
                onChange={() => toggleTecnico(t.id)}
              />
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                <ImageWithFallback
                  src={t.avatar ?? undefined}
                  alt={t.firstName}
                  fallbackSrc="/avatarsinperfil.jpg"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                    {t.firstName} {t.firstLastName}
                  </p>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                    {t.role}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{t.email}</p>
              </div>
            </label>
          );
        })}
      </div>

      {/* Botones de acción */}
      <div className="flex gap-2.5 justify-end pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={isAssigning}
          className="
            text-xs sm:text-sm px-4 py-2.5 rounded-xl font-medium
            text-slate-600 border border-slate-200
            hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer
            disabled:opacity-50
          "
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isAssigning}
          className="
            inline-flex items-center gap-2
            text-xs sm:text-sm px-5 py-2.5 rounded-xl font-semibold
            bg-brand text-white shadow-sm
            hover:bg-brand-light transition-all cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {isAssigning && <Loader2 size={15} className="animate-spin" />}
          <span>{isAssigning ? "Asignando..." : "Guardar cambios"}</span>
        </button>
      </div>
    </div>
  );
}
