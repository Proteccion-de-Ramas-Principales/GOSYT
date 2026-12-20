import { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { useDestroyCompanyMutation } from "../hooks/TanStack-Query/useDestroyCompanyMutation";

interface DestroyCompanyModalProps {
  companyId: number;
  companyName: string;
  usersCount: number;
  ordersCount: number;
  isOpen: boolean;
  onClose: () => void;
  onDestroyed: () => void;
}

export default function DestroyCompanyModal({
  companyId,
  companyName,
  usersCount,
  ordersCount,
  isOpen,
  onClose,
  onDestroyed,
}: DestroyCompanyModalProps) {
  const [confirmInput, setConfirmInput] = useState("");
  const [reason, setReason] = useState("");
  const destroyMutation = useDestroyCompanyMutation();

  if (!isOpen) return null;

  const isExactMatch = confirmInput.trim() === companyName.trim();

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isExactMatch) return;

    await destroyMutation.mutateAsync({
      companyId,
      confirmName: confirmInput.trim(),
      reason: reason.trim() || undefined,
    });
    setConfirmInput("");
    setReason("");
    onDestroyed();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Confirmar destrucción de empresa"
    >
      <form
        onSubmit={handleConfirm}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-red-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-red-100 bg-red-50 px-5 py-3.5">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="size-5 shrink-0" />
            <h3 className="text-sm font-bold">Destrucción Total en Cascada</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancelar eliminación"
            className="cursor-pointer rounded-lg p-1 text-red-400 hover:bg-red-100 hover:text-red-700"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3.5 p-5 text-xs text-slate-700">
          <p className="leading-relaxed">
            Esta acción es <strong>irreversible</strong>. Eliminará de PostgreSQL,
            MongoDB y Cloudinary todos los datos de{" "}
            <strong className="text-red-700">{companyName}</strong>:
          </p>

          <ul className="list-disc space-y-1 rounded-xl bg-slate-50 p-3 pl-7 text-slate-600">
            <li>{usersCount} usuarios registrados (y sus avatares)</li>
            <li>{ordersCount} órdenes de trabajo, evidencias y asignaciones</li>
            <li>Mensajes de chat, notificaciones, pagos y suscripción</li>
            <li>Lead asociado al correo del propietario</li>
          </ul>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Escribe <span className="select-all text-red-700">{companyName}</span> para confirmar:
            </label>
            <input
              type="text"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder={companyName}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-brand-text outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-600">
              Motivo de auditoría (opcional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej. Empresa de prueba o solicitud de baja definitiva"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-brand-text outline-none focus:border-slate-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!isExactMatch || destroyMutation.isPending}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="size-3.5" />
            {destroyMutation.isPending
              ? "Eliminando..."
              : "Eliminar empresa definitivamente"}
          </button>
        </div>
      </form>
    </div>
  );
}
