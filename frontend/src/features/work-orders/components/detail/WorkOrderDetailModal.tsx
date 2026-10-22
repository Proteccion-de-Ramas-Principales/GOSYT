import { useState } from "react";
import Modal from "@/components/common/Modal";
import { useAuth } from "@/contexts/AuthContexts";
import WorkOrderStatusBadge, { WorkOrderPriorityBadge } from "../WorkOrderStatusBadge";
import WorkOrderSlaBadge from "../WorkOrderSlaBadge";
import OrderDetailTabs, { type DetailTabId } from "./OrderDetailTabs";
import OverviewTab from "./tabs/OverviewTab";
import ChatTab from "./tabs/ChatTab";
import PhotosTab from "./tabs/PhotosTab";
import MaterialsTab from "./tabs/MaterialsTab";
import CostsTab from "./tabs/CostsTab";
import type { WorkOrder } from "../../types/workOrder.types";

interface WorkOrderDetailModalProps {
  order: WorkOrder | null;
  onClose: () => void;
  onManageTechnicians?: (order: WorkOrder) => void;
}

export default function WorkOrderDetailModal({
  order,
  onClose,
  onManageTechnicians,
}: WorkOrderDetailModalProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DetailTabId>("resumen");

  if (!order) return null;

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  return (
    <Modal
      onClose={onClose}
      title={`${order.numeroOrden} — ${order.titulo}`}
    >
      <div className="flex flex-col gap-4 text-xs sm:text-sm">
        {/* Badges de estado, prioridad y SLA */}
        <div className="flex flex-wrap items-center gap-2">
          <WorkOrderStatusBadge status={order.estado} size="md" />
          <WorkOrderPriorityBadge priority={order.prioridad} size="md" />
          <WorkOrderSlaBadge fechaLimite={order.fechaLimite} estado={order.estado} size="md" showOnTime={true} />
        </div>

        {/* Barra modular de pestañas (activas según feature flags) */}
        <OrderDetailTabs activeTab={activeTab} onChangeTab={setActiveTab} />

        {/* Contenido de la pestaña activa */}
        {activeTab === "resumen" && (
          <OverviewTab
            order={order}
            isOwnerOrJefe={isOwnerOrJefe}
            onManageTechnicians={onManageTechnicians}
            onClose={onClose}
          />
        )}

        {activeTab === "chat" && <ChatTab order={order} />}
        {activeTab === "fotos" && <PhotosTab order={order} />}
        {activeTab === "materiales" && <MaterialsTab order={order} />}
        {activeTab === "costos" && <CostsTab order={order} />}
      </div>
    </Modal>
  );
}
