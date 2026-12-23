import { useState, useEffect, useRef } from "react";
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
import { useOrderEvidencesQuery } from "../../hooks/TanStack-Query/useOrderEvidences";
import { isFeatureEnabled } from "@/config/features";
import type { WorkOrder } from "../../types/workOrder.types";

interface WorkOrderDetailModalProps {
  order: WorkOrder | null;
  onClose: () => void;
  onManageTechnicians?: (order: WorkOrder) => void;
  initialUnreadChatCount?: number;
  initialTab?: DetailTabId;
}

export default function WorkOrderDetailModal({
  order,
  onClose,
  onManageTechnicians,
  initialUnreadChatCount = 0,
  initialTab,
}: WorkOrderDetailModalProps) {
  const { user } = useAuth();
  const { socket } = useSocketCtx();
  const [activeTab, setActiveTab] = useState<DetailTabId>(initialTab || "resumen");
  const [unreadChatCount, setUnreadChatCount] = useState<number>(initialUnreadChatCount);
  const countedMessagesRef = useRef<Set<string>>(new Set());

  // Sincronizar tab inicial cuando cambia desde URL o prop
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Consultar historial para calcular mensajes sin leer inicialmente
  const { data: cachedMessages } = useChatMessagesQuery(order?.id ?? 0);
  const { data: evidencesData } = useOrderEvidencesQuery(
    isFeatureEnabled("PHOTOS") && order?.id ? order.id : 0
  );
  const evidencesCount = evidencesData?.evidences?.length ?? 0;

  // 1. Unirse a la sala de la orden mientras el modal esté abierto
  useEffect(() => {
    if (!socket || !order?.id) return;
    socket.emit("join:order", order.id);
    return () => {
      socket.emit("leave:order", order.id);
    };
  }, [socket, order?.id]);

  useEffect(() => {
    if (initialUnreadChatCount > 0) {
      setUnreadChatCount(initialUnreadChatCount);
    }
  }, [initialUnreadChatCount]);

  useEffect(() => {
    if (activeTab === "chat") {
      setUnreadChatCount(0);
      countedMessagesRef.current.clear();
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

  // 2. Escuchar mensajes entrantes (tanto de sala exclusiva como de alerta de empresa)
  useEffect(() => {
    if (!socket || !order) return;

    const handleIncomingMessage = (msg: {
      orderId: number;
      userId?: number;
      senderId?: number;
      text?: string;
      createdAt?: string | Date;
      _id?: string;
    }) => {
      const msgOrderId = Number(msg.orderId);
      const senderId = Number(msg.userId ?? msg.senderId);
      if (msgOrderId !== Number(order.id) || senderId === Number(user?.id)) return;

      const dedupeKey = msg._id || `${senderId}_${String(msg.createdAt || "")}_${msg.text || ""}`;
      if (countedMessagesRef.current.has(dedupeKey)) return;
      countedMessagesRef.current.add(dedupeKey);

      if (activeTab !== "chat") {
        setUnreadChatCount((prev) => prev + 1);
      }
    };

    socket.on("chat:message", handleIncomingMessage);
    socket.on("chat:new_message_alert", handleIncomingMessage);

    return () => {
      socket.off("chat:message", handleIncomingMessage);
      socket.off("chat:new_message_alert", handleIncomingMessage);
    };
  }, [socket, order, activeTab, user?.id]);

  if (!order) return null;

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  const handleTabChange = (tab: DetailTabId) => {
    setActiveTab(tab);
    if (tab === "chat") {
      setUnreadChatCount(0); // Tipo WhatsApp: al entrar al chat se borra el número
      countedMessagesRef.current.clear();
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
          evidencesCount={evidencesCount}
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
