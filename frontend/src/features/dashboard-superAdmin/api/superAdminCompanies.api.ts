import { request } from "@/services/http/request";
import type {
  CompanyFilterStatus,
  DestroyCompanySummary,
  PaginationMeta,
  SuperAdminCompanyDetail,
  SuperAdminCompanySummary,
  SuperAdminGlobalMetrics,
  UpdateManualSubscriptionPayload,
} from "../types/superAdminCompany.types";

export interface GetCompaniesResponse {
  companies: SuperAdminCompanySummary[];
  pagination: PaginationMeta;
}

export async function getSuperAdminCompanies(params: {
  search?: string;
  status?: CompanyFilterStatus;
  page?: number;
  limit?: number;
}): Promise<GetCompaniesResponse> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const qs = query.toString();
  const path = qs ? `superadmin/companies?${qs}` : "superadmin/companies";

  const res = await request(path, null, { method: "GET" });
  if (!res?.success) {
    throw new Error(res?.message || "Error al obtener empresas");
  }

  return {
    companies: Array.isArray(res?.data?.companies) ? res.data.companies : [],
    pagination: res?.data?.pagination ?? {
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    },
  };
}

export async function getSuperAdminCompanyDetail(
  companyId: number
): Promise<SuperAdminCompanyDetail> {
  const res = await request(`superadmin/companies/${companyId}`, null, {
    method: "GET",
  });

  if (!res?.success || !res?.data?.companyDetail) {
    throw new Error(res?.message || "Error al obtener detalle de empresa");
  }

  return res.data.companyDetail as SuperAdminCompanyDetail;
}

export async function updateCompanySubscriptionApi(
  companyId: number,
  payload: UpdateManualSubscriptionPayload
): Promise<string> {
  const res = await request(
    `superadmin/companies/${companyId}/subscription`,
    payload,
    { method: "PATCH" }
  );

  if (!res?.success) {
    throw new Error(res?.message || "Error al actualizar suscripción");
  }

  return res?.message || "Suscripción actualizada manualmente";
}

export async function toggleCompanyStatusApi(
  companyId: number,
  isActive: boolean,
  reason?: string
): Promise<string> {
  const res = await request(
    `superadmin/companies/${companyId}/status`,
    { isActive, reason },
    { method: "PATCH" }
  );

  if (!res?.success) {
    throw new Error(res?.message || "Error al cambiar estado de la empresa");
  }

  return res?.message || "Estado de empresa actualizado";
}

export async function getSuperAdminMetrics(): Promise<SuperAdminGlobalMetrics> {
  const res = await request("superadmin/metrics", null, { method: "GET" });
  if (!res?.success || !res?.data?.companyMetrics) {
    throw new Error(res?.message || "Error al obtener métricas globales");
  }
  return res.data.companyMetrics as SuperAdminGlobalMetrics;
}

export async function destroyCompanyApi(
  companyId: number,
  confirmName: string,
  reason?: string
): Promise<{ message: string; summary: DestroyCompanySummary | null }> {
  const res = await request(
    `superadmin/companies/${companyId}`,
    { confirmName, reason },
    { method: "DELETE" }
  );

  if (!res?.success) {
    throw new Error(res?.message || "Error al eliminar la empresa");
  }

  return {
    message: res?.message || "Empresa eliminada permanentemente",
    summary: (res?.data?.destroySummary as DestroyCompanySummary) ?? null,
  };
}
