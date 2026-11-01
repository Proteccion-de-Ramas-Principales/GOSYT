import { useState, useEffect } from "react";
import Modal from "@/components/common/Modal";
import { useAuth } from "@/contexts/AuthContexts";
import { useSocketCtx } from "@/contexts/SocketContext";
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
  const { socket } = useSocketCtx();
  const [activeTab, setActiveTab] = useState<DetailTabId>("resumen");
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);

  // Escuchar mensajes entrantes cuando el modal está abierto pero en otra pestaña
  useEffect(() => {
    if (!socket || !order) return;

    const handleIncomingMessage = (newMessage: { orderId: number; userId: number }) => {
      if (
        Number(newMessage.orderId) === Number(order.id) &&
        Number(newMessage.userId) !== Number(user?.id)
      ) {
        if (activeTab !== "chat") {
          setUnreadChatCount((prev) => prev + 1);
        }
      }
    };

    socket.on("chat:message", handleIncomingMessage);
    return () => {
      socket.off("chat:message", handleIncomingMessage);
    };
  }, [socket, order, activeTab, user?.id]);

  if (!order) return null;

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  const handleTabChange = (tab: DetailTabId) => {
    setActiveTab(tab);
    if (tab === "chat") {
      setUnreadChatCount(0); // Tipo WhatsApp: al entrar al chat se borra el número
    }
  };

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

        {/* Barra modular de pestañas (activas según feature flags) con badge de no leídos */}
        <OrderDetailTabs
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          unreadChatCount={unreadChatCount}
        />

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
