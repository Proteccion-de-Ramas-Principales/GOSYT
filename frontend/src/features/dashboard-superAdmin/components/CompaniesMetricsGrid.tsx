import { Building2, CheckCircle2, Clock, DollarSign } from "lucide-react";
import MetricCard from "./MetricCard";
import { useSuperAdminMetricsQuery } from "../hooks/TanStack-Query/useSuperAdminMetricsQuery";

export default function CompaniesMetricsGrid() {
  const { data: metrics, isPending } = useSuperAdminMetricsQuery();

  if (isPending && !metrics) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((k) => (
          <div
            key={k}
            className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
          />
        ))}
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          value={metrics.totalCompanies}
          label="Total empresas"
          sub={`${metrics.suspendedCompanies} suspendidas · ${metrics.expiredSubscriptions} expiradas`}
          icon={Building2}
          tone="brand"
        />
        <MetricCard
          value={metrics.paidActiveCompanies}
          label="Suscripciones activas"
          sub="Planes de pago vigentes"
          icon={CheckCircle2}
          tone="success"
        />
        <MetricCard
          value={metrics.trialCompanies}
          label="En período Demo"
          sub="Potenciales clientes"
          icon={Clock}
          tone="pending"
        />
        <MetricCard
          value={`$${metrics.estimatedMrrUsd} USD`}
          label="MRR estimado"
          sub="Ingresos mensuales recurrentes"
          icon={DollarSign}
          tone="success"
        />
      </div>

      {/* Distribución compacta por plan */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-2.5 text-xs text-brand-text-muted shadow-sm">
        <span className="font-semibold text-brand-text">Distribución por plan:</span>
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700">
          Demo: {metrics.planDistribution.demo}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
          Emprendedor: {metrics.planDistribution.basic}
        </span>
        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-medium text-sky-700">
          Profesional: {metrics.planDistribution.intermediate}
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
          Empresarial: {metrics.planDistribution.advanced}
        </span>
      </div>
    </div>
  );
}
