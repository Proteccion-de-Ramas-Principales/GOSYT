import { ClipboardList, Clock, Play, Check, RefreshCw, Plus } from "lucide-react";

interface IWorkHeaderProps {
  total: number;
  pendingCount?: number;
  inProgressCount?: number;
  completedCount?: number;
  isFetching: boolean;
  reloadOrders: () => void;
  isOwnerOrJefe: boolean;
  setShowCreateModal: (show: boolean) => void;
}

export default function WorkHeader({
  total,
  pendingCount = 0,
  inProgressCount = 0,
  completedCount = 0,
  isFetching,
  reloadOrders,
  isOwnerOrJefe,
  setShowCreateModal,
}: IWorkHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* ── ENCABEZADO MÓVIL: Título, Subtítulo y Botón Redondo '+' (< lg) */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Órdenes de trabajo
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestiona, asigna y supervisa el trabajo de tu equipo
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={reloadOrders}
            disabled={isFetching}
            title="Recargar órdenes"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-40 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Recargar órdenes"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin text-brand-accent" : ""} />
          </button>

          {isOwnerOrJefe && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="w-10 h-10 rounded-full bg-brand-accent text-white flex items-center justify-center shadow-sm hover:bg-brand-accent/90 transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Nueva orden"
              title="Crear nueva orden"
            >
              <Plus size={22} />
            </button>
          )}
        </div>
      </div>

      {/* ── RESUMEN EN MÓVIL: 4 mini tarjetas compactas (< lg) */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:hidden">
        {/* Total */}
        <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-slate-100 shadow-xs flex flex-col items-center text-center">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 mb-1">
            <ClipboardList size={16} />
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Total</span>
          <span className="text-sm sm:text-base font-bold text-slate-900">{total}</span>
        </div>

        {/* Pendientes */}
        <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-slate-100 shadow-xs flex flex-col items-center text-center">
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 mb-1">
            <Clock size={16} />
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Pendientes</span>
          <span className="text-sm sm:text-base font-bold text-slate-900">{pendingCount}</span>
        </div>

        {/* En progreso */}
        <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-slate-100 shadow-xs flex flex-col items-center text-center">
          <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600 mb-1">
            <Play size={16} className="fill-current" />
          </div>
          <span className="text-[10px] text-slate-500 font-medium truncate max-w-full">En progreso</span>
          <span className="text-sm sm:text-base font-bold text-slate-900">{inProgressCount}</span>
        </div>

        {/* Completadas */}
        <div className="bg-white rounded-xl p-2 sm:p-2.5 border border-slate-100 shadow-xs flex flex-col items-center text-center">
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 mb-1">
            <Check size={16} strokeWidth={2.5} />
          </div>
          <span className="text-[10px] text-slate-500 font-medium truncate max-w-full">Completadas</span>
          <span className="text-sm sm:text-base font-bold text-slate-900">{completedCount}</span>
        </div>
      </div>

      {/* ── RESUMEN EN ESCRITORIO: 4 tarjetas amplias + Acciones (lg+) */}
      <div className="hidden lg:flex items-center justify-between gap-4">
        {/* 4 Tarjetas de estadísticas */}
        <div className="grid grid-cols-4 gap-4 flex-1">
          {/* Total */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-sm transition-shadow">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <ClipboardList size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 font-medium">Total</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{total}</p>
            </div>
          </div>

          {/* Pendientes */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-sm transition-shadow">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <Clock size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 font-medium">Pendientes</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{pendingCount}</p>
            </div>
          </div>

          {/* En progreso */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-sm transition-shadow">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600 shrink-0">
              <Play size={22} className="fill-current" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 font-medium">En progreso</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{inProgressCount}</p>
            </div>
          </div>

          {/* Completadas */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-sm transition-shadow">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Check size={22} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 font-medium">Completadas</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{completedCount}</p>
            </div>
          </div>
        </div>

        {/* Acciones principales escritorio */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={reloadOrders}
            disabled={isFetching}
            title="Recargar órdenes"
            className="p-3 rounded-2xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-40 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Recargar órdenes"
          >
            <RefreshCw size={18} className={isFetching ? "animate-spin text-brand-accent" : ""} />
          </button>

          {isOwnerOrJefe && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand-accent text-white font-semibold text-sm hover:bg-brand-accent/90 transition-all shadow-xs hover:shadow-md active:scale-98 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Plus size={18} />
              <span>Nueva orden</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
