import { Clock, Calendar, User, Crown } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";
import { formatLimitDate } from "@/features/work-orders/utils/orderFormatters";

interface OverviewTabProps {
  order: WorkOrder;
  isOwnerOrJefe: boolean;
  onManageTechnicians?: (order: WorkOrder) => void;
  onClose: () => void;
}

export default function OverviewTab({
  order,
  isOwnerOrJefe,
  onManageTechnicians,
  onClose,
}: OverviewTabProps) {
  const liderTech = order.lider || (order.liderId ? order.tecnicos?.find((t) => t.id === order.liderId) : null);
  const displayTech = liderTech || order.tecnicos?.[0];
  const isLider = !!liderTech && displayTech?.id === liderTech.id;
  const otherTechs = order.tecnicos ? order.tecnicos.filter((t) => t.id !== displayTech?.id) : [];

  return (
    <div className="flex flex-col gap-4 text-xs sm:text-sm">
      {/* Tarjeta de descripción */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 sm:p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
          Descripción
        </p>
        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
          {order.descripcion || "Sin descripción proporcionada."}
        </p>
      </div>

      {/* Grid de personas y asignaciones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Creador */}
        <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-white shadow-xs">
          <ImageWithFallback
            src={order.creadoPor?.avatar ?? undefined}
            alt={order.creadoPor?.firstName}
            fallbackSrc="/avatarsinperfil.jpg"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[11px] text-slate-400 font-medium">Creado por</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
              {order.creadoPor?.firstName} {order.creadoPor?.firstLastName}
            </p>
            <p className="text-[10px] text-slate-400 capitalize">{order.creadoPor?.role}</p>
          </div>
        </div>

        {/* Técnico o Líder asignado */}
        <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-white shadow-xs">
          {displayTech ? (
            <>
              <div className="relative shrink-0">
                <ImageWithFallback
                  src={displayTech.avatar ?? undefined}
                  alt={displayTech.firstName}
                  fallbackSrc="/avatarsinperfil.jpg"
                  className={`w-9 h-9 rounded-full object-cover border shrink-0 ${
                    isLider ? "border-amber-400 ring-2 ring-amber-300" : "border-slate-200"
                  }`}
                />
                {isLider && (
                  <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 shadow-xs">
                    <Crown size={9} className="fill-white" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-[11px] text-slate-400 font-medium">
                    {isLider ? "Líder asignado" : "Técnico asignado"}
                  </p>
                  {isLider && (
                    <span className="text-[9px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-1 py-0.2 rounded inline-flex items-center gap-0.5">
                      <Crown size={8} className="fill-amber-500" /> Líder
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                  {displayTech.firstName} {displayTech.firstLastName}
                </p>
                {otherTechs.length > 0 && (
                  <p className="text-[10px] text-slate-400 truncate">
                    + {otherTechs.length} técnico{otherTechs.length > 1 ? "s" : ""} de apoyo
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                <User size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400 font-medium">Técnico asignado</p>
                <p className="text-xs sm:text-sm font-medium text-slate-500 italic">
                  Sin asignar
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Lista detallada del equipo asignado si hay más de 1 técnico */}
      {order.tecnicos && order.tecnicos.length > 1 && (
        <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50/80 border border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Equipo Técnico Asignado ({order.tecnicos.length})
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {order.tecnicos.map((t) => {
              const techIsLider = t.id === liderTech?.id;
              return (
                <div
                  key={t.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${
                    techIsLider
                      ? "bg-amber-50 border-amber-300 text-amber-900 font-semibold"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <ImageWithFallback
                    src={t.avatar ?? undefined}
                    alt={t.firstName}
                    fallbackSrc="/avatarsinperfil.jpg"
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                  />
                  <span>
                    {t.firstName} {t.firstLastName}
                  </span>
                  {techIsLider && (
                    <span className="text-[9px] bg-amber-200/80 text-amber-800 px-1 rounded-xs font-bold">
                      Líder
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fechas de registro y vencimiento */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50/70 border border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Clock size={14} className="text-slate-400" />
          <span>
            Registrada:{" "}
            {new Date(order.createdAt).toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        {order.fechaLimite && (
          <div className="flex items-center gap-1.5 font-medium text-amber-700">
            <Calendar size={14} />
            <span>Límite: {formatLimitDate(order.fechaLimite)}</span>
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
        {isOwnerOrJefe && onManageTechnicians && (
          <button
            type="button"
            onClick={() => onManageTechnicians(order)}
            className="text-xs sm:text-sm px-4 py-2 rounded-xl font-semibold bg-brand/10 text-brand-dark hover:bg-brand/20 transition-colors cursor-pointer"
          >
            Gestionar técnicos
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="text-xs sm:text-sm px-4 py-2 rounded-xl font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
