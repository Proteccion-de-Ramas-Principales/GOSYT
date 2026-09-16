import { WorkOrder, WorkOrderStatus } from "../types/workOrder.types";
import { useAuth } from "@/contexts/AuthContexts";
import { ArrowRight, RotateCcw, Trash2, UserCheck, XCircle } from "lucide-react";

interface WorkOrderActionsProps {
  order: WorkOrder;
  onStatusChange: (orderId: number, status: WorkOrderStatus) => void;
  onDelete: (orderId: number) => void;
  onAssign: (order: WorkOrder) => void;
  onSelect: (order: WorkOrder) => void;
  isUpdateStatusPending: boolean;
  isDeleting: boolean;
}

export default function WorkOrderActions({
  order,
  onStatusChange,
  onDelete,
  onAssign,
  onSelect,
  isUpdateStatusPending,
  isDeleting,
}: WorkOrderActionsProps) {
  const { user } = useAuth();

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";
  const isTecnico = user?.role === "tecnico";

  console.log(
    "ORDER: ", 
    order.id,
    "ESTATUS_PENDING",
    isUpdateStatusPending,
    "DELTE_PENDING",
    isDeleting 
  )

  return (
    <div className="flex flex-wrap gap-2 mt-1 w-full">
      {/* Ver detalle/chat — disponible para todos */}
      <button
        onClick={() => onSelect(order)}
        className="
          flex items-center gap-1.5 text-xs font-semibold
          px-3 py-1.5 rounded-lg
          bg-brand text-white
          hover:bg-brand-light transition-colors cursor-pointer
        "
      >
        Ver detalle
        <ArrowRight size={13} />
      </button>

      {/* Asignar / Reasignar — solo owner/jefe */}
      {isOwnerOrJefe && (
        <button
          onClick={() => onAssign(order)}
          className="
            flex items-center gap-1.5 text-xs font-semibold
            px-3 py-1.5 rounded-lg
            bg-info/15 text-info
            border border-info/30
            hover:bg-info/25 transition-colors cursor-pointer
          "
        >
          <UserCheck size={13} />
          {order.tecnicos.length > 0
            ? "Gestionar Equipo"
            : "Asignar Técnicos"}
        </button>
      )}

      {/* Controles de Estado — SOLO para Técnicos asignados en el equipo */}
      {isTecnico &&
        order.tecnicos.some((t) => Number(t.id) === Number(user?.id)) && (
          <div className="flex gap-2">
            {(order.estado === "asignada" ||
              order.estado === "reabierta" ||
              (order.estado === "pendiente" &&
                order.tecnicos.length > 0)) && (
              <button
                onClick={() => onStatusChange(order.id, "en_progreso")}
                disabled={isUpdateStatusPending}
                className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-warning/15 text-warning
                  border border-warning/30
                  hover:bg-warning/25 transition-colors cursor-pointer
                "
              >
                Iniciar
              </button>
            )}

            {order.estado === "en_progreso" && (
              <button
                onClick={() => onStatusChange(order.id, "completada")}
                disabled={isUpdateStatusPending}
                className="
                  flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-lg
                  bg-success/15 text-success
                  border border-success/30
                  hover:bg-success/25 transition-colors cursor-pointer
                "
              >
                Completar
              </button>
            )}
          </div>
        )}

      {/* El Jefe NO cambia estados directamente de 'progreso', pero sí puede Cancelar / Reabrir */}

      {isOwnerOrJefe && (
        <div className="flex gap-2">
          {/* Botón Reabrir: si está completada o cancelada */}
          {(order.estado === "completada" ||
            order.estado === "cancelada") && (
            <button
              onClick={() => onStatusChange(order.id, "reabierta")}
              disabled={isUpdateStatusPending}
              className="
                flex items-center gap-1.5 text-xs font-semibold
                px-3 py-1.5 rounded-lg
                bg-brand-bg text-brand-text-muted
                border border-brand-border
                hover:bg-brand-light/10 transition-colors cursor-pointer
              "
            >
              <RotateCcw size={13} />
              Reabrir
            </button>
          )}

          {/* Botón Cancelar: si NO está finalizada ni ya cancelada */}
          {order.estado !== "completada" && order.estado !== "cancelada" && (
            <button
              onClick={() => onStatusChange(order.id, "cancelada")}
              disabled={isUpdateStatusPending}
              className="
                flex items-center gap-1.5 text-xs font-semibold
                px-3 py-1.5 rounded-lg
                bg-brand-error/10 text-brand-error
                border border-brand-error/20
                hover:bg-brand-error/20 transition-colors cursor-pointer
              "
            >
              <XCircle size={13} />
              {isUpdateStatusPending ? 'Cancelando...' : 'Cancelar'}
            </button>
          )}
        </div>
      )}

      {isOwnerOrJefe && order.estado === "completada" && (
        <span className="text-[10px] text-success font-medium self-center bg-success/10 px-2 py-0.5 rounded italic">
          Trabajo finalizado
        </span>
      )}

      {/* Eliminar — solo owner/jefe, alineado a la derecha */}
      {isOwnerOrJefe && (
        <button
          onClick={() => onDelete(order.id)}
          title="Eliminar orden"
          disabled={isDeleting}
          className="
            ml-auto flex items-center gap-1 text-xs
            px-2.5 py-1.5 rounded-lg
            text-brand-error hover:bg-brand-error/10
            transition-colors cursor-pointer
          "
        >
          <Trash2 size={13} />
        </button>
      )}
    </div>
  );
}
