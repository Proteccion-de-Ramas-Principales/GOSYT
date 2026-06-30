import { useState } from "react";
import { User, ChevronDown, ChevronUp } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { WorkOrder } from "../types/workOrder.types";

interface AssignedTechniciansProps{
order:WorkOrder;
}

export default function AssignedTechnicians({ order }: AssignedTechniciansProps) {
    const [showTeamNames, setShowTeamNames] = useState<boolean>(false);
  return (
    <>
        {/* Técnicos asignados (ahora soporta múltiples) */}
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <p className="text-[10px] text-brand-text uppercase tracking-wide leading-none">
            {order?.tecnicos.length > 1 ? "Equipo Técnico" : "Técnico"}
          </p>
          {order?.tecnicos.length > 0 ? (
            <div className="flex flex-col gap-2">
              <button
                className="flex -space-x-2 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setShowTeamNames(!showTeamNames)}
              >
                {order?.tecnicos?.map((tecnico) => (
                  <ImageWithFallback
                    key={tecnico.id}
                    src={tecnico.avatar ?? undefined}
                    alt={`${tecnico.firstName} ${tecnico.firstLastName}`}
                    fallbackSrc="/avatarsinperfil.jpg"
                    title={`${tecnico.firstName} ${tecnico.firstLastName} (${tecnico.role})`}
                    className="inline-block w-8 h-8 rounded-full ring-2 ring-brand-card object-cover shrink-0 border border-brand-border"
                  />
                ))}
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
                <div className="flex flex-col gap-1 bg-brand-bg/40 p-2 rounded-lg border border-brand-border animate-in fade-in slide-in-from-top-1">
                  {order?.tecnicos.map((t) => (
                    <div key={t.id} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-brand-text-muted truncate">
                        {t.firstName} {t.firstLastName}
                      </span>
                      <span className="text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded uppercase font-bold">
                        {t.role === "tecnico" ? "Técnico" : t.role}
                      </span>
                    </div>
                  ))}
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
