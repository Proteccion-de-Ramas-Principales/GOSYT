import { useQuery } from "@tanstack/react-query";
import { getSuperAdminMetrics } from "../../api/superAdminCompanies.api";
import { superAdminKeys } from "@/lib/queryKeys";

export function useSuperAdminMetricsQuery(enabled = true) {
  return useQuery({
    queryKey: superAdminKeys.metrics(),
    queryFn: getSuperAdminMetrics,
    enabled,
  });
}
