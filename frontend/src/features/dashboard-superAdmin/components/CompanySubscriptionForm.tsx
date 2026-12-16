import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Save } from "lucide-react";
import Swal from "sweetalert2";
import { useUpdateCompanyPlanMutation } from "../hooks/TanStack-Query/useUpdateCompanyPlanMutation";
import { useToggleCompanyStatusMutation } from "../hooks/TanStack-Query/useToggleCompanyStatusMutation";
import type {
  PlanName,
  SubscriptionStatus,
  SuperAdminCompanyDetail,
} from "../types/superAdminCompany.types";

interface CompanySubscriptionFormProps {
  companyId: number;
  detail: SuperAdminCompanyDetail;
  isOwnCompany: boolean;
}

export default function CompanySubscriptionForm({
  companyId,
  detail,
  isOwnCompany,
}: CompanySubscriptionFormProps) {
  const updatePlanMutation = useUpdateCompanyPlanMutation();
  const toggleStatusMutation = useToggleCompanyStatusMutation();

  const [planName, setPlanName] = useState<PlanName>("demo");
  const [subStatus, setSubStatus] = useState<SubscriptionStatus>("trial");
  const [extendDays, setExtendDays] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const loadedCompanyId = detail.company.id;
  const loadedPlanName = detail.subscription?.plan?.name as PlanName | undefined;
  const loadedSubStatus = detail.subscription?.status as SubscriptionStatus | undefined;

  useEffect(() => {
    if (!loadedCompanyId) return;
    if (loadedPlanName) setPlanName(loadedPlanName);
    if (loadedSubStatus) setSubStatus(loadedSubStatus);
    setExtendDays("");
    setReason("");
  }, [loadedCompanyId, loadedPlanName, loadedSubStatus]);

  const isMutating = updatePlanMutation.isPending || toggleStatusMutation.isPending;

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDays = extendDays.trim() ? Number(extendDays) : undefined;
    await updatePlanMutation.mutateAsync({
      companyId,
      payload: {
        planName,
        status: subStatus,
        ...(parsedDays ? { extendDays: parsedDays } : {}),
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      },
    });
    setExtendDays("");
    setReason("");
  };

  const handleToggleStatus = async () => {
    const nextActive = !detail.company.isActive;

    if (!nextActive) {
      const { isConfirmed, value: motivo } = await Swal.fire({
        title: "Suspender empresa",
        text: `Los usuarios de "${detail.company.companyName}" no podrán iniciar sesión mientras esté suspendida.`,
        input: "text",
        inputPlaceholder: "Motivo de suspensión (opcional)",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, suspender",
        cancelButtonText: "Cancelar",
      });
      if (!isConfirmed) return;
      await toggleStatusMutation.mutateAsync({
        companyId,
        isActive: false,
        reason: typeof motivo === "string" ? motivo : undefined,
      });
    } else {
      await toggleStatusMutation.mutateAsync({
        companyId,
        isActive: true,
        reason: "Reactivación manual desde panel SuperAdmin",
      });
    }
  };

  return (
    <form
      onSubmit={handleSaveSubscription}
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
          Control Manual de Plan y Estado
        </h3>
        {!isOwnCompany && (
          <button
            type="button"
            disabled={isMutating}
            onClick={handleToggleStatus}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
              detail.company.isActive
                ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            {detail.company.isActive ? (
              <>
                <Ban className="size-3.5" />
                Suspender empresa
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5" />
                Reactivar empresa
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Plan
          </label>
          <select
            aria-label="Plan"
            value={planName}
            onChange={(e) => setPlanName(e.target.value as PlanName)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-brand-text outline-none focus:border-brand"
          >
            <option value="demo">Demo (8 usuarios)</option>
            <option value="basic">Emprendedor ($20/mes)</option>
            <option value="intermediate">Profesional ($60/mes)</option>
            <option value="advanced">Empresarial ($110/mes)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Estado suscripción
          </label>
          <select
            aria-label="Estado suscripción"
            value={subStatus}
            onChange={(e) => setSubStatus(e.target.value as SubscriptionStatus)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-brand-text outline-none focus:border-brand"
          >
            <option value="trial">Trial (Demo)</option>
            <option value="active">Activa</option>
            <option value="expired">Expirada</option>
            <option value="canceled">Cancelada</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Extender días (opcional)
          </label>
          <input
            type="number"
            min={1}
            max={3650}
            value={extendDays}
            onChange={(e) => setExtendDays(e.target.value)}
            placeholder="Ej. 30"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-brand-text outline-none focus:border-brand"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Motivo o nota de auditoría (ej. pago por transferencia o cortesía)"
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-brand-text outline-none focus:border-brand"
        />
        <button
          type="submit"
          disabled={isMutating}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="size-3.5" />
          {updatePlanMutation.isPending ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
