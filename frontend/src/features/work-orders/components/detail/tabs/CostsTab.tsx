import { DollarSign } from "lucide-react";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";

interface CostsTabProps {
  order: WorkOrder;
}

export default function CostsTab({ order }: CostsTabProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
      <div className="w-12 h-12 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
        <DollarSign size={24} />
      </div>
      <h4 className="text-sm font-semibold text-slate-800 mb-1">
        Costos y Gastos ({order.numeroOrden})
      </h4>
      <p className="text-xs text-slate-500 max-w-sm">
        Módulo en integración progresiva (Fase MVP-F9). Permitirá registrar cotizaciones, órdenes de compra y costos asociados a la orden.
      </p>
    </div>
  );
}
