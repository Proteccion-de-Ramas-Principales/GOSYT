import { MessageSquare } from "lucide-react";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";


interface ChatTabProps {
  order: WorkOrder;
}

export default function ChatTab({ order }: ChatTabProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
      <div className="w-12 h-12 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-3">
        <MessageSquare size={24} />
      </div>
      <h4 className="text-sm font-semibold text-slate-800 mb-1">
        Chat en Vivo de la Orden {order.numeroOrden}
      </h4>
      <p className="text-xs text-slate-500 max-w-sm">
        Módulo en integración progresiva (Fase MVP-F6). Permitirá comunicación instantánea por WebSocket entre coordinadores y técnicos de campo.
      </p>
    </div>
  );
}
