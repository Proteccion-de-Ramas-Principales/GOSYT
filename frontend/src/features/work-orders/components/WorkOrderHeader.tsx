import { ClipboardList, RefreshCw, Plus } from "lucide-react";

interface IWorkHeaderProps {
  total: number;
  loading: boolean;
  reloadOrders: () => void;
  isOwnerOrJefe: boolean;
  setShowCreateModal: (show: boolean) => void;
}

export default function WorkHeader({
  total,
  loading,
  reloadOrders,
  isOwnerOrJefe,
  setShowCreateModal,
}: IWorkHeaderProps) {
  return (
    <>
      {/* ── ENCABEZADO ──────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="text-brand" size={22} />
          <h1 className="text-lg font-bold text-brand-text-muted">
            Órdenes de Trabajo
          </h1>
          {/* Total de órdenes como badge */}
          <span className="text-xs px-2 py-0.5 rounded-full bg-brand/15 text-brand font-semibold">
            {total}
          </span>
        </div>

        {/* Acciones del encabezado */}
        <div className="flex items-center gap-2">
          {/* Recargar manual */}
          <button
            onClick={reloadOrders}
            disabled={loading}
            title="Recargar órdenes"
            className="
              p-2 rounded-xl border border-brand-border
              text-brand-text hover:bg-brand-card
              transition-colors cursor-pointer
              disabled:opacity-40
            "
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>

          {/* Crear nueva orden — solo owner/jefe */}
          {isOwnerOrJefe && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="
                flex items-center gap-1.5 text-sm font-semibold
                px-4 py-2 rounded-xl
                bg-brand text-white
                hover:bg-brand-light transition-colors cursor-pointer
              "
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Nueva Orden</span>
              <span className="sm:hidden">Nueva</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
