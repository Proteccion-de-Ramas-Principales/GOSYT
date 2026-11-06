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
import { useChatMessagesQuery } from "../../hooks/TanStack-Query/useChatMessageQuery";
import type { WorkOrder } from "../../types/workOrder.types";

interface WorkOrderDetailModalProps {
  order: WorkOrder | null;
  onClose: () => void;
  onManageTechnicians?: (order: WorkOrder) => void;
  initialUnreadChatCount?: number;
}

export default function WorkOrderDetailModal({
  order,
  onClose,
  onManageTechnicians,
  initialUnreadChatCount = 0,
}: WorkOrderDetailModalProps) {
  const { user } = useAuth();
  const { socket } = useSocketCtx();
  const [activeTab, setActiveTab] = useState<DetailTabId>("resumen");
  const [unreadChatCount, setUnreadChatCount] = useState<number>(initialUnreadChatCount);

  // Consultar historial para calcular mensajes sin leer inicialmente
  const { data: cachedMessages } = useChatMessagesQuery(order?.id ?? 0);

  useEffect(() => {
    if (initialUnreadChatCount > 0) {
      setUnreadChatCount(initialUnreadChatCount);
    }
  }, [initialUnreadChatCount]);

  useEffect(() => {
    if (activeTab === "chat") {
      setUnreadChatCount(0);
      return;
    }
    if (Array.isArray(cachedMessages) && cachedMessages.length > 0 && user?.id) {
      const unread = cachedMessages.filter(
        (m) =>
          Array.isArray(m.readBy) &&
          !m.readBy.some((id) => Number(id) === Number(user.id)) &&
          Number(m.userId) !== Number(user.id)
      ).length;
      if (unread > 0) {
        setUnreadChatCount(unread);
      }
    }
  }, [cachedMessages, activeTab, user?.id]);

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
