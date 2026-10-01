import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";

export function useSuperAdminApi() {
    const { loading, executeApiCall } = useApiExecutor();

    const getAllLeads = useCallback(
        async () => {
            return executeApiCall(
                'superadmin/leads',
                'GET',
                null,
                null,
                (res) => ({
                    success: res.success,
                    lead: Array.isArray(res?.data?.lead) ? res?.data?.lead : [],
                    message: res?.message
                })
            );
        },
        [executeApiCall]
    );

    return {
        getAllLeads,
        loading
        // TODO: approveLead(id) -> PATCH superadmin/leads/:id/approve via useApiExecutor/request
        // TODO: rejectLead(id) -> PATCH superadmin/leads/:id/reject via useApiExecutor/request
    };
}
