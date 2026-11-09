export function WorkOrderTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-pulse">
      {/* Cabecera simulada */}
      <div className="bg-slate-50/80 border-b border-slate-100 px-5 py-3.5 grid grid-cols-12 gap-3 items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
        <div className="col-span-2 h-3.5 bg-slate-200/60 rounded w-16" />
        <div className="col-span-3 h-3.5 bg-slate-200/60 rounded w-32" />
        <div className="col-span-2 h-3.5 bg-slate-200/60 rounded w-20" />
        <div className="col-span-1 h-3.5 bg-slate-200/60 rounded w-16" />
        <div className="col-span-2 h-3.5 bg-slate-200/60 rounded w-24" />
        <div className="col-span-2 h-3.5 bg-slate-200/60 rounded w-16 justify-self-end" />
      </div>

      {/* Filas simuladas */}
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="px-5 py-4 grid grid-cols-12 gap-3 items-center"
          >
            {/* # Orden */}
            <div className="col-span-2">
              <div className="h-4 bg-slate-200/70 rounded-md w-24" />
            </div>

            {/* Título y descripción */}
            <div className="col-span-3 space-y-2">
              <div className="h-4 bg-slate-200/80 rounded w-4/5" />
              <div className="h-3 bg-slate-100 rounded w-3/5" />
            </div>

            {/* Estado + SLA */}
            <div className="col-span-2 space-y-1.5">
              <div className="h-5 bg-slate-100 rounded-full w-24" />
              <div className="h-4 bg-slate-100 rounded-full w-16" />
            </div>

            {/* Prioridad */}
            <div className="col-span-1">
              <div className="h-5 bg-slate-100 rounded-full w-16" />
            </div>

            {/* Creado por / Técnico */}
            <div className="col-span-2 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-200/70 shrink-0" />
              <div className="space-y-1 w-full">
                <div className="h-3 bg-slate-200/60 rounded w-20" />
                <div className="h-2.5 bg-slate-100 rounded w-12" />
              </div>
            </div>

            {/* Botón de acciones */}
            <div className="col-span-2 flex items-center justify-end gap-1.5">
              <div className="h-7 bg-slate-100 rounded-lg w-20" />
              <div className="h-7 w-7 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WorkOrderCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col gap-3.5"
        >
          {/* Encabezado: # Orden y Título */}
          <div className="space-y-1.5">
            <div className="h-3 bg-slate-200/70 rounded w-24" />
            <div className="h-4 bg-slate-200/80 rounded w-3/4" />
            <div className="h-3 bg-slate-100 rounded w-full" />
          </div>

          {/* Badges de estado, prioridad y SLA */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="h-5 bg-slate-100 rounded-full w-20" />
            <div className="h-5 bg-slate-100 rounded-full w-16" />
            <div className="h-5 bg-slate-100 rounded-full w-24" />
          </div>

          {/* Bloque técnico y fecha */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-200/70 shrink-0" />
              <div className="h-3 bg-slate-200/60 rounded w-20" />
            </div>
            <div className="h-3 bg-slate-100 rounded w-16" />
          </div>

          {/* Botones de acción */}
          <div className="flex items-center gap-2 pt-1 border-t border-slate-100/90">
            <div className="h-8 bg-slate-100 rounded-xl flex-1" />
            <div className="h-8 bg-slate-100 rounded-xl w-20" />
            <div className="h-8 w-8 bg-slate-100 rounded-xl shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
