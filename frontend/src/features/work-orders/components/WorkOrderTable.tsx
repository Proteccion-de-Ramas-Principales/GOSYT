
//  WorkOrderTable — Tabla de órdenes de trabajo para escritorio
//
//  Diseñada siguiendo fielmente la imagen de referencia:
//    - Fondo blanco con borde suave y sombra sutil
//    - Encabezados claros: # Orden, Título / Descripción, Estado,
//      Prioridad, Creado por, Técnico, Fecha, Acciones
//    - Badges redondeados con punto de color
//    - Avatares con información de creador y técnico
//    - Acciones compactas y alineadas con botón Ver detalle,
//      Asignar y menú contextual ⋮

import { Calendar, User, AlertTriangle, Crown, MessageSquare, Camera } from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import WorkOrderStatusBadge, { WorkOrderPriorityBadge } from "./WorkOrderStatusBadge";
import WorkOrderSlaBadge from "./WorkOrderSlaBadge";
import WorkOrderRowActions from "./WorkOrderRowActions";
import { formatOrderDate, isOrderOverdue } from "../utils/orderFormatters";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

interface WorkOrderTableProps {
  orders: WorkOrder[];
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void;
  onSelect: (order: WorkOrder) => void;
  isUpdatingStatus: (orderId: number) => boolean;
  isDeleting: (orderId: number) => boolean;
  unreadChatCounts?: Record<number, number>;
  unreadEvidenceCounts?: Record<number, number>;
}

const roleTranslations: Record<string, string> = {
  owner: "Propietario",
  jefe: "Jefe",
  tecnico: "Técnico",
};

export default function WorkOrderTable({
  orders,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
  isUpdatingStatus,
  isDeleting,
  unreadChatCounts = {},
  unreadEvidenceCounts = {},
}: WorkOrderTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-237.5">
          {/* Encabezado de columnas */}
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 text-[11px] font-bold tracking-wider">
              <th scope="col" className="py-3.5 pl-5 pr-3 w-36">
                # Orden
              </th>
              <th scope="col" className="py-3.5 px-3 min-w-50">
                Título / Descripción
              </th>
              <th scope="col" className="py-3.5 px-3 w-32">
                Estado
              </th>
              <th scope="col" className="py-3.5 px-3 w-28">
                Prioridad
              </th>
              <th scope="col" className="py-3.5 px-3 min-w-36">
                Creado por
              </th>
              <th scope="col" className="py-3.5 px-3 min-w-36">
                Técnico
              </th>
              <th scope="col" className="py-3.5 px-3 w-36">
                Fecha
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-5 text-right w-48">
                Acciones
              </th>
            </tr>
          </thead>

          {/* Filas de órdenes */}
          <tbody className="divide-y divide-slate-100/90 text-xs">
            {orders.map((order) => {
              const { date, time } = formatOrderDate(order.createdAt);
              const overdue = isOrderOverdue(order);
              const liderTech = order.lider || (order.liderId ? order.tecnicos?.find((t) => t.id === order.liderId) : null);
              const displayTech = liderTech || order.tecnicos?.[0];
              const isLider = !!liderTech && displayTech?.id === liderTech.id;
              const remainingTechs = (order.tecnicos?.length || 0) - 1;

              return (
                <tr
                  key={order.id}
                  className="hover:bg-slate-50/70 transition-colors group"
                >
                  {/* # Orden */}
                  <td className="py-3.5 pl-5 pr-3 font-mono font-bold text-slate-800 text-xs whitespace-nowrap align-middle">
                    {order.numeroOrden}
                  </td>

                  {/* Título y Descripción */}
                  <td className="py-3.5 px-3 align-middle max-w-xs xl:max-w-md">
                    <button
                      onClick={() => onSelect(order)}
                      className="text-left font-bold text-slate-900 text-xs sm:text-sm hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xs transition-colors line-clamp-1 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>{order.titulo}</span>
                      {(unreadChatCounts[order.id] || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-brand text-white animate-pulse">
                          <MessageSquare size={10} />
                          <span>{unreadChatCounts[order.id]}</span>
                        </span>
                      )}
                      {(unreadEvidenceCounts[order.id] || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-600 text-white animate-pulse">
                          <Camera size={10} />
                          <span>{unreadEvidenceCounts[order.id]}</span>
                        </span>
                      )}
                    </button>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 leading-relaxed">
                      {order.descripcion}
                    </p>
                  </td>

                  {/* Estado */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <WorkOrderStatusBadge status={order.estado} size="sm" />
                      <WorkOrderSlaBadge fechaLimite={order.fechaLimite} estado={order.estado} size="sm" />
                    </div>
                  </td>

                  {/* Prioridad */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <WorkOrderPriorityBadge priority={order.prioridad} size="sm" />
                  </td>

                  {/* Creado por */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <ImageWithFallback
                        src={order.creadoPor?.avatar ?? undefined}
                        alt={`${order.creadoPor?.firstName} ${order.creadoPor?.firstLastName}`}
                        fallbackSrc="/avatarsinperfil.jpg"
                        className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate leading-tight">
                          {order.creadoPor
                            ? `${order.creadoPor.firstName} ${order.creadoPor.firstLastName}`
                            : "Sistema"}
                        </p>
                        <p className="text-[10px] text-slate-400 capitalize leading-none mt-0.5">
                          {order.creadoPor?.role
                            ? (roleTranslations[order.creadoPor.role] ?? order.creadoPor.role)
                            : "Usuario"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Técnico asignado */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    {displayTech ? (
                      <div className="flex items-center gap-2">
                        <div className="relative shrink-0">
                          <ImageWithFallback
                            src={displayTech.avatar ?? undefined}
                            alt={`${displayTech.firstName} ${displayTech.firstLastName}`}
                            fallbackSrc="/avatarsinperfil.jpg"
                            className={`w-7 h-7 rounded-full object-cover border ${
                              isLider ? "border-amber-400 ring-1 ring-amber-400" : "border-slate-200"
                            }`}
                          />
                          {remainingTechs > 0 && (
                            <span
                              title={`+${remainingTechs} técnicos adicionales`}
                              className="absolute -top-1 -right-1.5 bg-brand text-white text-[9px] font-bold px-1 rounded-full leading-tight shadow-sm"
                            >
                              +{remainingTechs}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="text-xs font-semibold text-slate-800 truncate leading-tight">
                              {displayTech.firstName} {displayTech.firstLastName}
                            </p>
                            {isLider && (
                              <Crown size={12} className="fill-amber-500 text-amber-600 shrink-0"/>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 capitalize leading-none mt-0.5">
                            {isLider ? "Líder de Orden" : (roleTranslations[displayTech.role ?? "tecnico"] ?? "Técnico")}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                          <User size={13} className="text-slate-400" />
                        </div>
                        <span className="text-xs italic text-slate-400">
                          Sin asignar
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Fecha */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <div className="flex items-start gap-1.5 text-slate-600">
                      {overdue ? (
                        <AlertTriangle size={13} className="text-rose-500 shrink-0 mt-0.5" />
                      ) : (
                        <Calendar size={13} className="text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span
                          className={`text-xs block leading-tight ${
                            overdue ? "text-rose-600 font-semibold" : "text-slate-700"
                          }`}
                        >
                          {date}
                        </span>
                        {time && (
                          <span className="text-[11px] text-slate-400 block leading-tight mt-0.5">
                            {time}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Acciones */}
                  <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                    <WorkOrderRowActions
                      order={order}
                      onSelect={onSelect}
                      onAssign={onAssign}
                      onStatusChange={onStatusChange}
                      onDelete={onDelete}
                      isUpdatingStatus={isUpdatingStatus(order.id)}
                      isDeleting={isDeleting(order.id)}
                      variant="desktop"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
