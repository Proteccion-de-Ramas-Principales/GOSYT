import { Clock, Calendar, User } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";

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

        {/* Técnicos asignados */}
        <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-white shadow-xs">
          {order.tecnicos && order.tecnicos.length > 0 ? (
            <>
              <ImageWithFallback
                src={order.tecnicos[0]?.avatar ?? undefined}
                alt={order.tecnicos[0]?.firstName}
                fallbackSrc="/avatarsinperfil.jpg"
                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400 font-medium">
                  Técnico asignado {order.tecnicos.length > 1 ? `(+${order.tecnicos.length - 1})` : ""}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                  {order.tecnicos[0]?.firstName} {order.tecnicos[0]?.firstLastName}
                </p>
                <p className="text-[10px] text-slate-400 capitalize">{order.tecnicos[0]?.role}</p>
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
            <span>
              Límite:{" "}
              {new Date(order.fechaLimite).toLocaleDateString("es-ES", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </span>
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
