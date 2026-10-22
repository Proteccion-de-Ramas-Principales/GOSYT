import { Package } from "lucide-react";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";


interface MaterialsTabProps {
  order: WorkOrder;
}

export default function MaterialsTab({ order }: MaterialsTabProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
      <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
        <Package size={24} />
      </div>
      <h4 className="text-sm font-semibold text-slate-800 mb-1">
        Materiales y Repuestos ({order.numeroOrden})
      </h4>
      <p className="text-xs text-slate-500 max-w-sm">
        Módulo en integración progresiva (Fase MVP-F8). Permitirá inventariar repuestos e insumos consumidos durante la ejecución.
      </p>
    </div>
  );
}
