import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import { DemoRequestItem } from "../DemoRequest";

export function useSuperAdminApi() {
    const { loading, executeApiCall } = useApiExecutor();

    const getAllLeads = useCallback(
        async () => {
            return executeApiCall<DemoRequestItem[]>(
                'superadmin/leads',
                'GET',
                null,
                {
                    errorTitle: "Error al obtener leads",
                    success: "Leads obtenidos muy bien"
                },
                (res) => Array.isArray(res?.data?.lead) ? res?.data?.lead : []
            );
        },
        [executeApiCall]
    );

    return {
        getAllLeads,
        loading
    };
}
