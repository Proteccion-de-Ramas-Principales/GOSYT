import { useEffect, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Search,
  Users,
} from "lucide-react";
import { useSuperAdminCompaniesQuery } from "../hooks/TanStack-Query/useSuperAdminCompaniesQuery";
import type {
  CompanyFilterStatus,
  SuperAdminCompanySummary,
} from "../types/superAdminCompany.types";

interface CompaniesSectionProps {
  onSelectCompany: (companyId: number) => void;
}

const STATUS_FILTERS: Array<{ value: CompanyFilterStatus; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "active", label: "Activas" },
  { value: "trial", label: "Demo" },
  { value: "expired", label: "Expiradas" },
  { value: "suspended", label: "Suspendidas" },
];

const PLAN_LABELS: Record<string, string> = {
  demo: "Demo",
  basic: "Emprendedor",
  intermediate: "Profesional",
  advanced: "Empresarial",
};

function getCompanyStatusBadge(company: SuperAdminCompanySummary) {
  if (!company.isActive) {
    return {
      text: "Suspendida",
      className: "bg-red-50 text-red-700 border-red-200",
    };
  }
  const subStatus = company.subscription?.status;
  if (subStatus === "active") {
    return {
      text: "Activa",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (subStatus === "trial") {
    return {
      text: "Demo",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  if (subStatus === "expired") {
    return {
      text: "Expirada",
      className: "bg-rose-50 text-rose-700 border-rose-200",
    };
  }
  return {
    text: subStatus || "Sin plan",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  };
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default function CompaniesSection({
  onSelectCompany,
}: CompaniesSectionProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CompanyFilterStatus>("all");
  const [page, setPage] = useState(1);

  // Debounce de 350ms para no disparar una petición en cada tecla
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isFetching, isError, error } =
    useSuperAdminCompaniesQuery({
      search: debouncedSearch,
      status: statusFilter,
      page,
    });

  const companies = data?.companies ?? [];
  const pagination = data?.pagination ?? {
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  };

  const handleStatusChange = (nextStatus: CompanyFilterStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  return (
    <section className="flex flex-col gap-4">
      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar empresa por nombre..."
            aria-label="Buscar empresa por nombre"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-brand-text outline-none transition focus:border-brand focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => handleStatusChange(f.value)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-brand text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {isError && (
        <div className="rounded-2xl border border-brand-error/30 bg-brand-error/5 p-4 text-sm font-semibold text-brand-error">
          No se pudieron cargar las empresas:{" "}
          {error instanceof Error ? error.message : "error desconocido"}
        </div>
      )}

      {/* Estado de carga */}
      {isPending && companies.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-5">
          {[0, 1, 2].map((k) => (
            <div
              key={k}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <Building2 className="mb-2 size-10 text-slate-300" />
          <p className="text-sm font-semibold text-brand-text">
            No se encontraron empresas
          </p>
          <p className="mt-1 text-xs text-brand-text-muted">
            Prueba cambiando el texto de búsqueda o el filtro de estado.
          </p>
        </div>
      ) : (
        <>
          {/* Tabla Desktop */}
          <div className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Empresa</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Usuarios</th>
                  <th className="px-4 py-3 font-semibold">Órdenes</th>
                  <th className="px-4 py-3 font-semibold">Vencimiento</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((c) => {
                  const badge = getCompanyStatusBadge(c);
                  const planKey = c.subscription?.plan?.name ?? "";
                  const planLabel = PLAN_LABELS[planKey] || planKey || "—";
                  const maxUsers = c.subscription?.plan?.maxUsers;

                  return (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3 font-semibold text-brand-text">
                        {c.companyName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.text}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{planLabel}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.usersCount} / {maxUsers ?? "∞"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.ordersCount}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(c.subscription?.expiresAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectCompany(c.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-text transition hover:border-brand hover:text-brand"
                        >
                          <Eye className="size-3.5" />
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tarjetas Mobile / Tablet */}
          <div className="grid gap-3 lg:hidden">
            {companies.map((c) => {
              const badge = getCompanyStatusBadge(c);
              const planKey = c.subscription?.plan?.name ?? "";
              const planLabel = PLAN_LABELS[planKey] || planKey || "—";
              const maxUsers = c.subscription?.plan?.maxUsers;

              return (
                <div
                  key={c.id}
                  className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-brand-text">
                        {c.companyName}
                      </h3>
                      <p className="text-xs text-brand-text-muted">
                        Plan: {planLabel} · Vence:{" "}
                        {formatDate(c.subscription?.expiresAt)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5 text-slate-400" />
                        {c.usersCount}/{maxUsers ?? "∞"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ClipboardList className="size-3.5 text-slate-400" />
                        {c.ordersCount} órdenes
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCompany(c.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand/10 px-3 py-1.5 font-semibold text-brand transition hover:bg-brand/20"
                    >
                      <Eye className="size-3.5" />
                      Detalle
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paginación */}
          <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-3 text-xs text-brand-text-muted sm:flex-row">
            <span>
              Mostrando página {pagination.page} de {pagination.totalPages} (
              {pagination.total} empresas)
              {isFetching ? " · Actualizando..." : ""}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-brand-text disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Anterior
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-brand-text disabled:cursor-not-allowed disabled:opacity-40"
              >
                Siguiente
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
