import { useEffect, useState } from "react";
import {
  Ban,
  Building2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Mail,
  Save,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "@/contexts/AuthContexts";
import { useSuperAdminCompanyDetailQuery } from "../hooks/TanStack-Query/useSuperAdminCompanyDetailQuery";
import { useUpdateCompanyPlanMutation } from "../hooks/TanStack-Query/useUpdateCompanyPlanMutation";
import { useToggleCompanyStatusMutation } from "../hooks/TanStack-Query/useToggleCompanyStatusMutation";
import type { PlanName, SubscriptionStatus } from "../types/superAdminCompany.types";

interface CompanyDetailModalProps {
  companyId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const PLAN_LABELS: Record<string, string> = {
  demo: "Demo (Prueba 20 días)",
  basic: "Emprendedor ($20/mes)",
  intermediate: "Profesional ($60/mes)",
  advanced: "Empresarial ($110/mes)",
};

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default function CompanyDetailModal({
  companyId,
  isOpen,
  onClose,
}: CompanyDetailModalProps) {
  const { user } = useAuth();
  const { data: detail, isPending, isError, error } =
    useSuperAdminCompanyDetailQuery(isOpen ? companyId : null);

  const updatePlanMutation = useUpdateCompanyPlanMutation();
  const toggleStatusMutation = useToggleCompanyStatusMutation();

  const [planName, setPlanName] = useState<PlanName>("demo");
  const [subStatus, setSubStatus] = useState<SubscriptionStatus>("trial");
  const [extendDays, setExtendDays] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  // Sincroniza el formulario solo cuando cambia la empresa o los valores base de su suscripción
  const loadedCompanyId = detail?.company.id;
  const loadedPlanName = detail?.subscription?.plan?.name as PlanName | undefined;
  const loadedSubStatus = detail?.subscription?.status as SubscriptionStatus | undefined;

  useEffect(() => {
    if (!loadedCompanyId) return;
    if (loadedPlanName) setPlanName(loadedPlanName);
    if (loadedSubStatus) setSubStatus(loadedSubStatus);
    setExtendDays("");
    setReason("");
  }, [loadedCompanyId, loadedPlanName, loadedSubStatus]);

  if (!isOpen || companyId === null) return null;

  const isOwnCompany = Number(user?.companyId) === Number(companyId);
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
    if (!detail) return;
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Detalle de empresa"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Building2 className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-brand-text">
                {detail?.company.companyName ?? "Cargando empresa..."}
              </h2>
              <p className="text-xs text-brand-text-muted">
                ID #{companyId} · Registrada el{" "}
                {formatDate(detail?.company.createdAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {isPending ? (
            <div className="space-y-3">
              <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : isError || !detail ? (
            <div className="rounded-xl border border-brand-error/30 bg-brand-error/5 p-4 text-sm text-brand-error">
              {error instanceof Error
                ? error.message
                : "No se pudo cargar el detalle de la empresa."}
            </div>
          ) : (
            <>
              {/* Tarjetas resumen */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <ShieldCheck className="size-4 text-brand" />
                    Suscripción
                  </div>
                  <p className="mt-1 text-sm font-bold text-brand-text">
                    {PLAN_LABELS[detail.subscription?.plan?.name ?? ""] ||
                      detail.subscription?.plan?.name ||
                      "Sin plan"}
                  </p>
                  <p className="text-xs text-brand-text-muted">
                    Estado: {detail.subscription?.status ?? "—"} · Vence:{" "}
                    {formatDate(detail.subscription?.expiresAt)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Users className="size-4 text-brand" />
                    Personal Activo
                  </div>
                  <p className="mt-1 text-sm font-bold text-brand-text">
                    {detail.usersSummary.active} /{" "}
                    {detail.subscription?.plan?.maxUsers ?? "Ilimitado"}
                  </p>
                  <p className="text-xs text-brand-text-muted">
                    {detail.usersSummary.byRole.owner} owner ·{" "}
                    {detail.usersSummary.byRole.jefe} jefes ·{" "}
                    {detail.usersSummary.byRole.tecnico} técnicos
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <ClipboardList className="size-4 text-brand" />
                    Órdenes de Trabajo
                  </div>
                  <p className="mt-1 text-sm font-bold text-brand-text">
                    {detail.ordersSummary.total} totales
                  </p>
                  <p className="text-xs text-brand-text-muted">
                    Completadas: {detail.ordersSummary.byStatus.completada ?? 0}{" "}
                    · En progreso:{" "}
                    {detail.ordersSummary.byStatus.en_progreso ?? 0}
                  </p>
                </div>
              </div>

              {/* Gestión manual de plan y estado (Sub-fase B) */}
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
                      onChange={(e) =>
                        setSubStatus(e.target.value as SubscriptionStatus)
                      }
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

              {/* Propietario */}
              {detail.owner && (
                <div className="rounded-xl border border-slate-100 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Propietario (Owner)
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-brand-text">
                      {detail.owner.firstName} {detail.owner.firstLastName}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-brand-text-muted">
                      <Mail className="size-3.5" />
                      {detail.owner.email}
                    </span>
                  </div>
                </div>
              )}

              {/* Últimos pagos */}
              <div className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-4 text-slate-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Últimos Pagos ({detail.recentPayments.length})
                  </h3>
                </div>
                {detail.recentPayments.length === 0 ? (
                  <p className="mt-2 text-xs text-brand-text-muted">
                    Sin transacciones registradas en Stripe.
                  </p>
                ) : (
                  <div className="mt-2 divide-y divide-slate-100 text-xs">
                    {detail.recentPayments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between py-2"
                      >
                        <span>
                          Plan {p.planName ?? "—"} · {formatDate(p.createdAt)}
                        </span>
                        <span className="font-semibold text-brand-text">
                          ${p.amount} {p.currency.toUpperCase()} ({p.status})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Pie */}
        <div className="flex justify-end border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-brand-text hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
