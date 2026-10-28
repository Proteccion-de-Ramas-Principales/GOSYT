import { useState } from "react";
import { User, ChevronDown, ChevronUp, Crown } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { WorkOrder } from "../types/workOrder.types";

interface AssignedTechniciansProps {
  order: WorkOrder;
}

export default function AssignedTechnicians({ order }: AssignedTechniciansProps) {
  const [showTeamNames, setShowTeamNames] = useState<boolean>(false);
  const liderId = order?.liderId ?? order?.lider?.id ?? null;

  return (
    <>
      {/* Técnicos asignados (con indicador de líder) */}
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-[10px] text-brand-text uppercase tracking-wide leading-none">
            {order?.tecnicos?.length > 1 ? "Equipo Técnico" : "Técnico"}
          </p>
          {liderId && (
            <span
              title="Esta orden cuenta con un Líder asignado"
              className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-100/90 px-1 rounded-sm leading-none py-0.5"
            >
              <Crown size={9} className="fill-amber-500 text-amber-600" /> Líder
            </span>
          )}
        </div>

        {order?.tecnicos && order.tecnicos.length > 0 ? (
          <div className="flex flex-col gap-2">
            <button
              className="flex -space-x-2 overflow-hidden cursor-pointer hover:opacity-85 transition-opacity"
              onClick={() => setShowTeamNames(!showTeamNames)}
            >
              {order.tecnicos.map((tecnico) => {
                const isLider = tecnico.id === liderId;
                return (
                  <div key={tecnico.id} className="relative inline-block shrink-0">
                    <ImageWithFallback
                      src={tecnico.avatar ?? undefined}
                      alt={`${tecnico.firstName} ${tecnico.firstLastName}`}
                      fallbackSrc="/avatarsinperfil.jpg"
                      title={`${tecnico.firstName} ${tecnico.firstLastName}${isLider ? " (Líder de Orden)" : ""}`}
                      className={`inline-block w-8 h-8 rounded-full object-cover shrink-0 border ${
                        isLider
                          ? "ring-2 ring-amber-400 border-amber-300"
                          : "ring-2 ring-brand-card border-brand-border"
                      }`}
                    />
                    {isLider && (
                      <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 shadow-xs">
                        <Crown size={8} className="fill-white" />
                      </span>
                    )}
                  </div>
                );
              })}
              {showTeamNames ? (
                <ChevronUp
                  size={14}
                  className="ml-2 self-center text-brand-text"
                />
              ) : (
                <ChevronDown
                  size={14}
                  className="ml-2 self-center text-brand-text"
                />
              )}
            </button>

            {/* Lista desplegable de nombres y roles */}
            {showTeamNames && (
              <div className="flex flex-col gap-1.5 bg-brand-bg/40 p-2.5 rounded-lg border border-brand-border animate-in fade-in slide-in-from-top-1">
                {order.tecnicos.map((t) => {
                  const isLider = t.id === liderId;
                  return (
                    <div key={t.id} className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-brand-text truncate">
                        {t.firstName} {t.firstLastName}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isLider && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.5 rounded font-bold inline-flex items-center gap-0.5">
                            <Crown size={9} className="fill-amber-500 text-amber-600" /> Líder
                          </span>
                        )}
                        <span className="text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded uppercase font-bold">
                          {t.role === "tecnico" ? "Técnico" : t.role}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-brand-bg border border-dashed border-brand-border flex items-center justify-center shrink-0">
              <User size={14} className="text-brand-text" />
            </div>
            <p className="text-xs text-brand-text italic">Sin asignar</p>
          </div>
        )}
      </div>
    </>
  );
}
