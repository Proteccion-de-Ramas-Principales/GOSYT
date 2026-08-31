import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";


export function useSuperAdminApi() {
    const { loading, executeApiCall } = useApiExecutor();

    const getAllLeads = useCallback(
        async() => {
            return executeApiCall(
                'superadmin/leads',
                'GET',
            )
        },
        [executeApiCall]
    );

    return {
        getAllLeads,
        loading
    }

  
}
