import type { SuperAdminCompanySummary } from "../types/superAdminCompany.types";

export const PLAN_LABELS: Record<string, string> = {
  demo: "Demo",
  basic: "Emprendedor",
  intermediate: "Profesional",
  advanced: "Empresarial",
};

export const PLAN_DETAIL_LABELS: Record<string, string> = {
  demo: "Demo (Prueba 20 días)",
  basic: "Emprendedor ($20/mes)",
  intermediate: "Profesional ($60/mes)",
  advanced: "Empresarial ($110/mes)",
};

export function formatSuperAdminDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export function getCompanyStatusBadge(company: SuperAdminCompanySummary) {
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
