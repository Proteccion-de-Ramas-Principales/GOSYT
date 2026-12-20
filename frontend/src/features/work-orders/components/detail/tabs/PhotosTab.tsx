import { Camera } from "lucide-react";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";

interface PhotosTabProps {
  order: WorkOrder;
}

export default function PhotosTab({ order }: PhotosTabProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
      <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
        <Camera size={24} />
      </div>
      <h4 className="text-sm font-semibold text-slate-800 mb-1">
        Evidencias Fotográficas ({order.numeroOrden})
      </h4>
      <p className="text-xs text-slate-500 max-w-sm">
        Módulo en integración progresiva (Fase MVP-F7). Permitirá cargar y previsualizar fotografías antes/después del servicio sincronizadas con Cloudinary.
      </p>
    </div>
  );
}
