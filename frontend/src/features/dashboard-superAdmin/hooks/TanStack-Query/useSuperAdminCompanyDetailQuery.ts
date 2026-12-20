import { useQuery } from "@tanstack/react-query";
import { getSuperAdminCompanyDetail } from "../../api/superAdminCompanies.api";
import { superAdminKeys } from "@/lib/queryKeys";

export function useSuperAdminCompanyDetailQuery(companyId: number | null) {
  return useQuery({
    queryKey: superAdminKeys.companyDetail(companyId),
    queryFn: () => getSuperAdminCompanyDetail(companyId!),
    enabled: companyId !== null && companyId > 0,
  });
}
