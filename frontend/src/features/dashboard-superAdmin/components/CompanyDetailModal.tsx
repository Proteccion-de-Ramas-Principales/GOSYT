import { useState } from "react";
import {
  Building2,
  ClipboardList,
  CreditCard,
  Mail,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContexts";
import { useSuperAdminCompanyDetailQuery } from "../hooks/TanStack-Query/useSuperAdminCompanyDetailQuery";
import CompanySubscriptionForm from "./CompanySubscriptionForm";
import DestroyCompanyModal from "./DestroyCompanyModal";
import {
  formatSuperAdminDate,
  PLAN_DETAIL_LABELS,
} from "../utils/companyFormatters";

interface CompanyDetailModalProps {
  companyId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CompanyDetailModal({
  companyId,
  isOpen,
  onClose,
}: CompanyDetailModalProps) {
  const { user } = useAuth();
  const [isDestroyOpen, setIsDestroyOpen] = useState(false);
  const {
    data: detail,
    isPending,
    isError,
    error,
  } = useSuperAdminCompanyDetailQuery(isOpen ? companyId : null);

  if (!isOpen || companyId === null) return null;

  const isOwnCompany = Number(user?.companyId) === Number(companyId);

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
                {formatSuperAdminDate(detail?.company.createdAt)}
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
                    {PLAN_DETAIL_LABELS[
                      detail.subscription?.plan?.name ?? ""
                    ] ||
                      detail.subscription?.plan?.name ||
                      "Sin plan"}
                  </p>
                  <p className="text-xs text-brand-text-muted">
                    Estado: {detail.subscription?.status ?? "—"} · Vence:{" "}
                    {formatSuperAdminDate(detail.subscription?.expiresAt)}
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

              {/* Control manual extraído a subcomponente dedicado */}
              <CompanySubscriptionForm
                companyId={companyId}
                detail={detail}
                isOwnCompany={isOwnCompany}
              />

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
                          Plan {p.planName ?? "—"} ·{" "}
                          {formatSuperAdminDate(p.createdAt)}
                        </span>
                        <span className="font-semibold text-brand-text">
                          ${p.amount} {p.currency.toUpperCase()} ({p.status})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Zona de peligro: Destrucción total en cascada */}
              {!isOwnCompany && (
                <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wide text-red-700">
                      Zona de peligro
                    </h3>
                    <p className="mt-0.5 text-xs text-red-600">
                      Elimina permanentemente la empresa, sus usuarios, órdenes y archivos.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDestroyOpen(true)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                  >
                    <Trash2 className="size-3.5" />
                    Eliminar empresa
                  </button>
                </div>
              )}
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

      {detail && isDestroyOpen && (
        <DestroyCompanyModal
          companyId={companyId}
          companyName={detail.company.companyName}
          usersCount={detail.usersSummary.total}
          ordersCount={detail.ordersSummary.total}
          isOpen={isDestroyOpen}
          onClose={() => setIsDestroyOpen(false)}
          onDestroyed={() => {
            setIsDestroyOpen(false);
            onClose();
          }}
        />
      )}
    </div>
  );
}
