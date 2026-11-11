import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import type { Iuser } from "@/types/auth";
import type { IAlertMessages } from "@/types/messages";

export interface EmployeeMutationResult {
    user?: Iuser;
    message?: string;
}

export interface BulkUploadResult {
    users?: Iuser[];
    message?: string;
}

export interface DeleteResult {
    message?: string;
}

export function useEmployeeApi() {
    const { executeApiCall } = useApiExecutor();

    // 1. Obtener todos los empleados de una empresa (GET) -> Retorna array directo para la query
    const getEmployeesByCompany = useCallback(
        async (
            companyId: number,
            alertMessages: IAlertMessages = {}
        ): Promise<Iuser[]> => {
            return executeApiCall<Iuser[]>(
                `users/company/${companyId}`,
                "GET",
                null,
                alertMessages,
                (res) => (Array.isArray(res?.data?.user) ? res.data.user : [])
            );
        },
        [executeApiCall]
    );

    // 2. Registrar empleado individual (POST) -> Extrae usuario y mensaje
    const registerEmployee = useCallback(
        async (
            payload: FormData | Record<string, any>,
            alertMessages: IAlertMessages = {}
        ): Promise<EmployeeMutationResult> => {
            return executeApiCall<EmployeeMutationResult>(
                "users/register-employee",
                "POST",
                payload,
                alertMessages,
                (res) => ({
                    user: res?.data?.user,
                    message: res?.message,
                })
            );
        },
        [executeApiCall]
    );

    // 3. Carga masiva de empleados vía archivo Excel / CSV (POST) -> Extrae lista y mensaje
    const registerEmployeesMassive = useCallback(
        async (
            payload: FormData,
            alertMessages: IAlertMessages = {}
        ): Promise<BulkUploadResult> => {
            return executeApiCall<BulkUploadResult>(
                "users/bulk-upload",
                "POST",
                payload,
                alertMessages,
                (res) => ({
                    users: res?.data?.user,
                    message: res?.message,
                })
            );
        },
        [executeApiCall]
    );

    // 4. Actualizar empleado (PUT) -> Extrae usuario y mensaje
    const updateEmployee = useCallback(
        async (
            id: number,
            payload: FormData | Record<string, any>,
            alertMessages: IAlertMessages = {}
        ): Promise<EmployeeMutationResult> => {
            return executeApiCall<EmployeeMutationResult>(
                `users/${id}`,
                "PUT",
                payload,
                alertMessages,
                (res) => ({
                    user: res?.data?.user,
                    message: res?.message,
                })
            );
        },
        [executeApiCall]
    );

    // 5. Eliminar empleado (DELETE) -> Extrae mensaje
    const deleteEmployee = useCallback(
        async (
            id: number,
            alertMessages: IAlertMessages = {}
        ): Promise<DeleteResult> => {
            return executeApiCall<DeleteResult>(
                `users/${id}`,
                "DELETE",
                null,
                alertMessages,
                (res) => ({
                    message: res?.message,
                })
            );
        },
        [executeApiCall]
    );

    return {
        getEmployeesByCompany,
        registerEmployee,
        registerEmployeesMassive,
        updateEmployee,
        deleteEmployee,
    };
}
