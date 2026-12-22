import { useState } from "react";
import Modal from "@/components/common/Modal";
import type { FeedbackItem, FeedbackStatus } from "@/features/feedback/types/feedback.types";

interface FeedbackReplyModalProps {
  item: FeedbackItem | null;
  onClose: () => void;
  onSubmit: (params: {
    id: string;
    status: FeedbackStatus;
    reply: string;
    sendEmail: boolean;
  }) => Promise<void>;
  isSubmitting?: boolean;
}

export default function FeedbackReplyModal({
  item,
  onClose,
  onSubmit,
  isSubmitting = false,
}: FeedbackReplyModalProps) {
  const [status, setStatus] = useState<FeedbackStatus>(item?.status || "en_revision");
  const [reply, setReply] = useState<string>("");
  const [sendEmail, setSendEmail] = useState<boolean>(true);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      id: item.id,
      status,
      reply: reply.trim(),
      sendEmail,
    });
    onClose();
  };

  return (
    <Modal onClose={onClose} title="Gestionar y Responder Feedback">
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="rounded-xl border border-gray-100 bg-slate-50 p-3.5 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-text-muted">
            <span className="font-semibold text-brand-text">
              {item.companyName} · {item.userName}
            </span>
            <span>{item.userEmail}</span>
          </div>
          <p className="font-bold text-brand-text">{item.subject}</p>
          {Array.isArray(item.messages) && item.messages.length > 0 ? (
            <div className="max-h-44 overflow-y-auto space-y-1.5 pt-1">
              {item.messages.map((msg, idx) => (
                <div
                  key={`${item.id}-modal-msg-${idx}`}
                  className={`rounded-lg px-2.5 py-1.5 text-xs ${
                    msg.senderRole === "superadmin"
                      ? "bg-emerald-50 text-emerald-950 border border-emerald-200"
                      : "bg-white text-brand-text border border-gray-200"
                  }`}
                >
                  <span className="font-semibold">
                    {msg.senderRole === "superadmin" ? "Soporte GOSYT" : msg.senderName}:{" "}
                  </span>
                  <span className="whitespace-pre-line">{msg.message}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-brand-text-muted whitespace-pre-line">
              {item.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="sa-fb-status"
            className="block text-xs font-semibold text-brand-text-muted mb-1"
          >
            Estado
          </label>
          <select
            id="sa-fb-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as FeedbackStatus)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm text-brand-text focus:outline-none focus:border-brand"
          >
            <option value="pendiente">Pendiente</option>
            <option value="en_revision">En revisión</option>
            <option value="implementado">Implementado</option>
            <option value="descartado">Descartado</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="sa-fb-reply"
            className="block text-xs font-semibold text-brand-text-muted mb-1"
          >
            Respuesta para el cliente
          </label>
          <textarea
            id="sa-fb-reply"
            rows={4}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Ej: ¡Hola! Gracias por tu sugerencia. Ya lanzamos esta mejora en GOSYT..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-brand-text focus:outline-none focus:border-brand"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-brand-text cursor-pointer">
          <input
            type="checkbox"
            checked={sendEmail}
            onChange={(e) => setSendEmail(e.target.checked)}
            className="size-4 rounded border-gray-300 text-brand focus:ring-brand"
          />
          Enviar respuesta por correo electrónico a {item.userEmail}
        </label>

        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-brand-text-muted hover:bg-gray-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting || (sendEmail && !reply.trim())}
            className="px-5 py-2 rounded-xl bg-brand text-white text-xs font-semibold hover:bg-brand-light cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? "Guardando..."
              : sendEmail
                ? "Guardar y enviar correo"
                : "Guardar estado"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
