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

    const rejectLead = useCallback(
        async (email: string, reason: string) => {
            return executeApiCall(
                'superadmin/leads/reject',
                'POST',
                { email, reason },
            );
        },
        [executeApiCall]
    );

    const deleteLead = useCallback(
        async (id: string | number) => {
            return executeApiCall(
                `superadmin/leads/deleted/${id}`,
                'DELETE',
                null,
            );
        },
        [executeApiCall]
    );

    return {
        getAllLeads,
        rejectLead,
        deleteLead,
        loading
        // TODO: approveLead(email) -> POST superadmin/leads/approve via useApiExecutor/request
    };
}
