import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getSuperAdminCompanies } from "../../api/superAdminCompanies.api";
import { superAdminKeys } from "@/lib/queryKeys";
import type { CompanyFilterStatus } from "../../types/superAdminCompany.types";

export function useSuperAdminCompaniesQuery(params: {
  search: string;
  status: CompanyFilterStatus;
  page: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: superAdminKeys.companies({
      search: params.search,
      status: params.status,
      page: params.page,
    }),
    queryFn: () =>
      getSuperAdminCompanies({
        search: params.search,
        status: params.status,
        page: params.page,
        limit: 12,
      }),
    placeholderData: keepPreviousData,
    enabled: params.enabled ?? true,
  });
}
