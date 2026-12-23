import { FileText, MessageSquare, Camera, Package, DollarSign } from "lucide-react";
import { isFeatureEnabled } from "@/config/features";

export type DetailTabId = "resumen" | "chat" | "fotos" | "materiales" | "costos";

interface OrderDetailTabsProps {
  activeTab: DetailTabId;
  onChangeTab: (tab: DetailTabId) => void;
  unreadChatCount?: number;
  evidencesCount?: number;
}

export default function OrderDetailTabs({
  activeTab,
  onChangeTab,
  unreadChatCount = 0,
  evidencesCount = 0,
}: OrderDetailTabsProps) {
  const tabs: { id: DetailTabId; label: string; icon: React.ReactNode; enabled: boolean }[] = [
    {
      id: "resumen",
      label: "Resumen",
      icon: <FileText size={14} />,
      enabled: true,
    },
    {
      id: "chat",
      label: "Chat en Vivo",
      icon: <MessageSquare size={14} />,
      enabled: isFeatureEnabled("CHAT"),
    },
    {
      id: "fotos",
      label: "Evidencias Fotográficas",
      icon: <Camera size={14} />,
      enabled: isFeatureEnabled("PHOTOS"),
    },
    {
      id: "materiales",
      label: "Materiales",
      icon: <Package size={14} />,
      enabled: isFeatureEnabled("MATERIALS"),
    },
    {
      id: "costos",
      label: "Costos",
      icon: <DollarSign size={14} />,
      enabled: isFeatureEnabled("EXPENSES"),
    },
  ];

  const visibleTabs = tabs.filter((t) => t.enabled);

  // Si solo está el resumen visible, no saturamos la UI con barra de tabs
  if (visibleTabs.length <= 1) {
    return null;
  }

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-100 scrollbar-none">
      {visibleTabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              isActive
                ? "bg-brand text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.id === "chat" && unreadChatCount > 0 ? (
              <span
                className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? "bg-white text-brand" : "bg-brand text-white"
                } animate-pulse shadow-xs`}
              >
                {unreadChatCount > 99 ? "99+" : unreadChatCount}
              </span>
            ) : null}
            {tab.id === "fotos" && evidencesCount > 0 ? (
              <span
                className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? "bg-white text-brand" : "bg-slate-200 text-slate-700"
                }`}
              >
                {evidencesCount > 99 ? "99+" : evidencesCount}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
