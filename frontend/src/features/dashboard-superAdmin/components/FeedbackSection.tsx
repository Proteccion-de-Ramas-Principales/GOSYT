import { useState } from "react";
import { Mail, MessageSquareText, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import type { FeedbackItem } from "@/features/feedback/types/feedback.types";
import {
  useDeleteFeedbackMutation,
  useReplyFeedbackMutation,
  useSuperAdminFeedbackQuery,
} from "../hooks/TanStack-Query/useSuperAdminFeedback";
import FeedbackReplyModal from "./FeedbackReplyModal";

const CATEGORY_LABELS: Record<string, string> = {
  nueva_funcion: "Nueva función",
  mejora: "Mejora",
  error: "Error",
  otro: "Otro",
};

const STATUS_BADGE: Record<string, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  en_revision: "bg-sky-100 text-sky-800",
  implementado: "bg-emerald-100 text-emerald-800",
  descartado: "bg-slate-100 text-slate-600",
};

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  en_revision: "En revisión",
  implementado: "Implementado",
  descartado: "Descartado",
};

export default function FeedbackSection() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState<FeedbackItem | null>(null);

  const { data: items = [], isPending, isError, error } =
    useSuperAdminFeedbackQuery({ status: statusFilter, category: categoryFilter });

  const replyMutation = useReplyFeedbackMutation();
  const deleteMutation = useDeleteFeedbackMutation();

  const handleDelete = async (item: FeedbackItem) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Eliminar feedback",
      text: `¿Eliminar "${item.subject}" de ${item.companyName}?`,
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!confirm.isConfirmed) return;
    await deleteMutation.mutateAsync(item.id);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="size-5 text-brand" />
          <h2 className="text-base font-bold text-brand-text">
            Buzón de Feedback ({items.length})
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-text focus:border-brand focus:outline-none"
          >
            <option value="all">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_revision">En revisión</option>
            <option value="implementado">Implementado</option>
            <option value="descartado">Descartado</option>
          </select>

          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-text focus:border-brand focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            <option value="nueva_funcion">Nueva función</option>
            <option value="mejora">Mejora</option>
            <option value="error">Error</option>
            <option value="otro">Otro</option>
          </select>
        </div>
      </div>

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error instanceof Error ? error.message : "No se pudo cargar el feedback."}
        </div>
      )}

      {isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-28 animate-pulse rounded-2xl bg-white border border-gray-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-brand-text-muted">
          No hay sugerencias registradas con estos filtros.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[item.status] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {STATUS_LABELS[item.status] || item.status}
                    </span>
                    <span className="text-xs text-brand-text-muted">
                      {new Date(item.createdAt).toLocaleDateString("es-CO")}
                    </span>
                    {item.unreadBySuperAdmin && (
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                        Nuevo mensaje del cliente
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-brand-text">{item.subject}</h3>
                  <p className="text-xs text-brand-text-muted">
                    {item.companyName} · {item.userName} ({item.userEmail})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-light transition cursor-pointer"
                  >
                    <Mail className="size-3.5" />
                    Responder
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={deleteMutation.isPending}
                    aria-label={`Eliminar feedback ${item.subject}`}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                    Eliminar
                  </button>
                </div>
              </div>

              {Array.isArray(item.messages) && item.messages.length > 0 ? (
                <div className="space-y-2">
                  {item.messages.map((msg, idx) => {
                    const isSupport = msg.senderRole === "superadmin";
                    return (
                      <div
                        key={`${item.id}-sa-msg-${idx}`}
                        className={`rounded-xl p-3 text-xs border ${
                          isSupport
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                            : "border-gray-100 bg-slate-50 text-brand-text"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold">
                            {isSupport ? "Soporte GOSYT" : msg.senderName}
                          </span>
                          <span className="text-[10px] opacity-70">
                            {new Date(msg.createdAt).toLocaleString("es-CO", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                        <p className="whitespace-pre-line">{msg.message}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <p className="text-xs text-brand-text whitespace-pre-line bg-slate-50 rounded-xl p-3">
                    {item.message}
                  </p>

                  {item.superAdminReply && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                      <p className="font-semibold">Respuesta enviada:</p>
                      <p className="mt-0.5 whitespace-pre-line">{item.superAdminReply}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedItem && (
        <FeedbackReplyModal
          key={selectedItem.id}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          isSubmitting={replyMutation.isPending}
          onSubmit={async (params) => {
            await replyMutation.mutateAsync(params);
          }}
        />
      )}
    </div>
  );
}
