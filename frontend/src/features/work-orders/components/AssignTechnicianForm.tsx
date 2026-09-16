import { useState } from "react";
import type { WorkOrder } from "../types/workOrder.types";
import { useAuth } from "@/contexts/AuthContexts";
import ImageWithFallback from "@/components/common/ImageWithFallback";

// Componente simple para seleccionar técnico de la lista
export default function AssignTechnicianForm({
  order,
  onAssign,
  onCancel,
  isAssigning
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
  //const [loading, setLoading] = useState(false);

  const toggleTecnico = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id],
    );
  };

  const handleConfirm = async () => {
    
    await onAssign(selectedIds);
  
  };

  return (
    <div className="glass rounded-2xl border border-white/50 p-5 flex flex-col gap-4 w-full max-w-sm shadow-elegant">
      <p className="text-sm text-brand-text">
        Selecciona el técnico para esta orden:
      </p>

      {/* Lista de técnicos con checklist */}
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto custom-scrollbar">
        {tecnicos.length === 0 && (
          <p className="text-xs text-brand-text italic text-center py-4">
            No hay técnicos disponibles.
          </p>
        )}
        {tecnicos.map((t) => (
          <label
            key={t.id}
            className={`
              flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer
              ${
                selectedIds.includes(t.id)
                  ? "border-brand bg-brand/10"
                  : "border-brand-border hover:bg-brand"
              }
            `}
          >
            <input
              type="checkbox"
              className="w-4 h-4 accent-brand cursor-pointer"
              checked={selectedIds.includes(t.id)}
              onChange={() => toggleTecnico(t.id)}
            />
            <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center shrink-0">
              <ImageWithFallback
                src={t.avatar ?? undefined}
                alt={t.firstName}
                fallbackSrc="/avatarsinperfil.jpg"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-brand-text-muted truncate">
                {t.firstName} {t.firstLastName}
              </p>
              <p className="text-[10px] text-brand-text truncate">{t.email}</p>
              <p className="text-xs text-brand-text truncate ">{t.role}</p>
            </div>
          </label>
        ))}
      </div>

      {/* Botones */}
      <div className="flex gap-2 justify-end">
        <button
          onClick={onCancel}
          className="text-sm px-4 py-2 rounded-xl border border-brand-border text-brand-text hover:bg-brand-bg cursor-pointer"
        >
          Cancelar
        </button>
        <button
          onClick={handleConfirm}
          disabled={isAssigning}
          className="text-sm px-5 py-2 rounded-xl font-semibold bg-brand text-white hover:bg-brand-light cursor-pointer disabled:opacity-50"
        >
          {isAssigning ? "Asignando..." : "Guardar Cambios"}
        </button>
      </div>
    </div>
  );
}
