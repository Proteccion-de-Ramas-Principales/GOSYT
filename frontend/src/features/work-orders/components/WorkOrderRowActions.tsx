
//  WorkOrderRowActions
//  Acciones profesionales para órdenes en escritorio y móvil
//  Reutiliza las mismas funciones de permisos, mutaciones y modales.


import { MoreVertical, UserCheck, Play, CheckCircle2, RotateCcw, XCircle, Trash2, Eye, Loader2 } from "lucide-react";
import { Menu, MenuItem, MenuButton } from "@szhsin/react-menu";
import "@szhsin/react-menu/dist/index.css";
import "@szhsin/react-menu/dist/transitions/slide.css";
import { useAuth } from "@/contexts/AuthContexts";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";

interface WorkOrderRowActionsProps {
  order: WorkOrder;
  onSelect: (order: WorkOrder) => void;
  onAssign: (order: WorkOrder) => void;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  isUpdatingStatus: boolean;
  isDeleting: boolean;
  variant?: "desktop" | "mobile";
}

export default function WorkOrderRowActions({
  order,
  onSelect,
  onAssign,
  onStatusChange,
  onDelete,
  isUpdatingStatus,
  isDeleting,
  variant = "desktop",
}: WorkOrderRowActionsProps) {
  const { user } = useAuth();
  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";
  const isTecnico = user?.role === "tecnico";
  const isAssignedTecnico =
    isTecnico &&
    order.tecnicos?.some((t) => Number(t.id) === Number(user?.id));

  const canStart =
    isAssignedTecnico &&
    (order.estado === "pendiente" ||
      order.estado === "asignada" ||
      order.estado === "reabierta");

  const canComplete = isAssignedTecnico && order.estado === "en_progreso";
  const canReopen =
    isOwnerOrJefe &&
    (order.estado === "completada" || order.estado === "cancelada");
  const canCancel =
    isOwnerOrJefe &&
    order.estado !== "completada" &&
    order.estado !== "cancelada";

  if (variant === "mobile") {
    return (
      <div className="flex items-center gap-2 w-full pt-1">
        {/* Botón principal: Ver detalle */}
        <button
          onClick={() => onSelect(order)}
          className="
            flex-1 py-2 px-3 rounded-xl
            bg-brand text-white font-semibold text-xs
            hover:bg-brand-light active:scale-95
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
            transition-all cursor-pointer text-center shadow-sm
          "
        >
          Ver detalle
        </button>

        {/* Botón secundario: Asignar (Jefe/Owner) o Iniciar/Completar (Técnico) */}
        {isOwnerOrJefe && (
          <button
            onClick={() => onAssign(order)}
            className="
              py-2 px-3 rounded-xl
              bg-brand/10 text-brand-dark/90 dark:text-brand
              border border-brand/25 font-semibold text-xs
              hover:bg-brand/20 active:scale-95
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              transition-all cursor-pointer text-center
            "
          >
            Asignar
          </button>
        )}

        {canStart && (
          <button
            onClick={() => onStatusChange(order.id, "en_progreso")}
            disabled={isUpdatingStatus}
            className="
              py-2 px-3 rounded-xl
              bg-amber-50 text-amber-700
              border border-amber-200 font-semibold text-xs
              hover:bg-amber-100 active:scale-95
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              transition-all cursor-pointer text-center
            "
          >
            {isUpdatingStatus ? <Loader2 size={13} className="animate-spin" /> : "Iniciar"}
          </button>
        )}

        {canComplete && (
          <button
            onClick={() => onStatusChange(order.id, "completada")}
            disabled={isUpdatingStatus}
            className="
              py-2 px-3 rounded-xl
              bg-emerald-50 text-emerald-700
              border border-emerald-200 font-semibold text-xs
              hover:bg-emerald-100 active:scale-95
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              transition-all cursor-pointer text-center
            "
          >
            {isUpdatingStatus ? <Loader2 size={13} className="animate-spin" /> : "Completar"}
          </button>
        )}

        {/* Menú contextual de tres puntos */}
        <Menu
          menuButton={
            <MenuButton
              aria-label="Más opciones"
              className="
                p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
                transition-colors cursor-pointer border border-transparent hover:border-slate-200
              "
            >
              <MoreVertical size={16} />
            </MenuButton>
          }
          transition
          align="end"
          menuClassName="rounded-xl! p-1.5! shadow-xl! border! border-slate-100! bg-white! text-xs z-50 min-w-44"
        >
          <MenuItem
            onClick={() => onSelect(order)}
            className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-slate-700! hover:bg-slate-50! cursor-pointer"
          >
            <Eye size={14} className="text-slate-400" />
            <span>Detalle completo</span>
          </MenuItem>

          {isOwnerOrJefe && (
            <MenuItem
              onClick={() => onAssign(order)}
              className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-slate-700! hover:bg-slate-50! cursor-pointer"
            >
              <UserCheck size={14} className="text-slate-400" />
              <span>Gestionar técnicos</span>
            </MenuItem>
          )}

          {canReopen && (
            <MenuItem
              onClick={() => onStatusChange(order.id, "reabierta")}
              disabled={isUpdatingStatus}
              className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-amber-700! hover:bg-amber-50! cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Reabrir orden</span>
            </MenuItem>
          )}

          {canCancel && (
            <MenuItem
              onClick={() => onStatusChange(order.id, "cancelada")}
              disabled={isUpdatingStatus}
              className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-rose-600! hover:bg-rose-50! cursor-pointer"
            >
              <XCircle size={14} />
              <span>Cancelar orden</span>
            </MenuItem>
          )}

          {isOwnerOrJefe && (
            <>
              <div className="my-1 border-t border-slate-100" />
              <MenuItem
                onClick={() => onDelete(order.id)}
                disabled={isDeleting || isUpdatingStatus}
                className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-rose-600! hover:bg-rose-50! cursor-pointer"
              >
                {isDeleting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                <span>Eliminar orden</span>
              </MenuItem>
            </>
          )}
        </Menu>
      </div>
    );
  }

  // Versión escritorio (Desktop)
  return (
    <div className="flex items-center gap-1.5 justify-end">
      {/* Botón primario: Ver detalle */}
      <button
        onClick={() => onSelect(order)}
        className="
          inline-flex items-center justify-center
          px-3 py-1.5 rounded-lg
          bg-brand text-white font-semibold text-xs
          hover:bg-brand-light active:scale-95
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
          transition-all cursor-pointer shadow-sm
        "
      >
        Ver detalle
      </button>

      {/* Botón secundario: Asignar (Owner/Jefe) */}
      {isOwnerOrJefe && (
        <button
          onClick={() => onAssign(order)}
          className="
            inline-flex items-center justify-center
            px-3 py-1.5 rounded-lg
            bg-brand/10 text-brand-dark/90 dark:text-brand
            border border-brand/25 font-semibold text-xs
            hover:bg-brand/20 active:scale-95
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
            transition-all cursor-pointer
          "
        >
          Asignar
        </button>
      )}

      {/* Acciones de técnico según ciclo */}
      {canStart && (
        <button
          onClick={() => onStatusChange(order.id, "en_progreso")}
          disabled={isUpdatingStatus}
          className="
            inline-flex items-center gap-1
            px-2.5 py-1.5 rounded-lg
            bg-amber-50 text-amber-700
            border border-amber-200 font-semibold text-xs
            hover:bg-amber-100 transition-colors cursor-pointer
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
          "
        >
          {isUpdatingStatus ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <>
              <Play size={11} className="fill-current" />
              <span>Iniciar</span>
            </>
          )}
        </button>
      )}

      {canComplete && (
        <button
          onClick={() => onStatusChange(order.id, "completada")}
          disabled={isUpdatingStatus}
          className="
            inline-flex items-center gap-1
            px-2.5 py-1.5 rounded-lg
            bg-emerald-50 text-emerald-700
            border border-emerald-200 font-semibold text-xs
            hover:bg-emerald-100 transition-colors cursor-pointer
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
          "
        >
          {isUpdatingStatus ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <>
              <CheckCircle2 size={12} />
              <span>Completar</span>
            </>
          )}
        </button>
      )}

      {/* Menú de opciones adicionales ⋮ */}
      <Menu
        menuButton={
          <MenuButton
            aria-label="Opciones de orden"
            className="
              p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
              transition-colors cursor-pointer border border-transparent hover:border-slate-200
            "
          >
            <MoreVertical size={16} />
          </MenuButton>
        }
        transition
        align="end"
        menuClassName="rounded-xl! p-1.5! shadow-xl! border! border-slate-100! bg-white! text-xs z-50 min-w-44"
      >
        <MenuItem
          onClick={() => onSelect(order)}
          className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-slate-700! hover:bg-slate-50! cursor-pointer"
        >
          <Eye size={14} className="text-slate-400" />
          <span>Detalle completo</span>
        </MenuItem>

        {isOwnerOrJefe && (
          <MenuItem
            onClick={() => onAssign(order)}
            className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-slate-700! hover:bg-slate-50! cursor-pointer"
          >
            <UserCheck size={14} className="text-slate-400" />
            <span>Gestionar técnicos</span>
          </MenuItem>
        )}

        {canReopen && (
          <MenuItem
            onClick={() => onStatusChange(order.id, "reabierta")}
            disabled={isUpdatingStatus}
            className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-amber-700! hover:bg-amber-50! cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reabrir orden</span>
          </MenuItem>
        )}

        {canCancel && (
          <MenuItem
            onClick={() => onStatusChange(order.id, "cancelada")}
            disabled={isUpdatingStatus}
            className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-rose-600! hover:bg-rose-50! cursor-pointer"
          >
            <XCircle size={14} />
            <span>Cancelar orden</span>
          </MenuItem>
        )}

        {isOwnerOrJefe && (
          <>
            <div className="my-1 border-t border-slate-100" />
            <MenuItem
              onClick={() => onDelete(order.id)}
              disabled={isDeleting || isUpdatingStatus}
              className="flex! items-center! gap-2! py-2! px-3! rounded-lg! text-rose-600! hover:bg-rose-50! cursor-pointer"
            >
              {isDeleting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
              <span>Eliminar orden</span>
            </MenuItem>
          </>
        )}
      </Menu>
    </div>
  );
}
