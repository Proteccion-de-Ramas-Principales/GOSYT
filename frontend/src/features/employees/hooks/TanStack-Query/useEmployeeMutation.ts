import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    useEmployeeApi,
    EmployeeMutationResult,
    BulkUploadResult,
    DeleteResult,
} from "../../api/useEmployeeApi";
import { employeesKeys } from "@/lib/queryKeys";
import type { Iuser } from "@/types/auth";

export function useEmployeeMutation() {
    const queryClient = useQueryClient();
    const {
        registerEmployeesMassive,
        registerEmployee,
        updateEmployee,
        deleteEmployee,
    } = useEmployeeApi();

    // 1. Mutación para Carga Masiva (Excel / CSV)
    const uploadMassiveMutation = useMutation<BulkUploadResult, Error, File>({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append("file", file);
            return await registerEmployeesMassive(formData, {
                errorTitle: "Error al cargar plantilla de empleados",
            });
        },
        onSuccess: (data) => {
            // data extrae: { users?: Iuser[], message?: string }
            if (data?.users || data?.message) {
                // Invalida el caché de empleados para sincronizar en tiempo real
                queryClient.invalidateQueries({ queryKey: employeesKeys.all });
            }
        },
    });

    // 2. Mutación para Crear un Empleado Manualmente (Formulario)
    const createEmployeeMutation = useMutation<
        EmployeeMutationResult,
        Error,
        FormData | Record<string, any>
    >({
        mutationFn: async (payload: FormData | Record<string, any>) => {
            return await registerEmployee(payload, {
                errorTitle: "Error al registrar empleado",
            });
        },
        onSuccess: (data) => {
            // data extrae: { user?: Iuser, message?: string }
            if (data?.user) {
                // Invalida el caché para que el nuevo empleado aparezca al instante
                queryClient.invalidateQueries({ queryKey: employeesKeys.all });
            }
        },
    });

    // 3. Mutación para Actualizar un Empleado
    const updateEmployeeMutation = useMutation<
        EmployeeMutationResult,
        Error,
        { id: number; payload: FormData | Record<string, any> }
    >({
        mutationFn: async ({ id, payload }) => {
            return await updateEmployee(id, payload, {
                errorTitle: "Error al actualizar empleado",
            });
        },
        onSuccess: (data) => {
            // data extrae: { user?: Iuser, message?: string }
            if (data?.user) {
                queryClient.invalidateQueries({ queryKey: employeesKeys.all });
            }
        },
    });

    // 4. Mutación para Eliminar un Empleado
    const deleteEmployeeMutation = useMutation<DeleteResult, Error, number>({
        mutationFn: async (id: number) => {
            return await deleteEmployee(id, {
                errorTitle: "Error al eliminar empleado",
            });
        },
        onSuccess: (_data, id) => {
            // Remueve de inmediato al usuario de cualquier lista en caché
            queryClient.setQueriesData<Iuser[]>({ queryKey: employeesKeys.all }, (prev = []) =>
                prev.filter((emp) => emp.id !== id)
            );
            // Invalida el caché de empleados para sincronizar en tiempo real
            queryClient.invalidateQueries({ queryKey: employeesKeys.all });
        },
    });

    return {
        uploadMassiveMutation,
        createEmployeeMutation,
        updateEmployeeMutation,
        deleteEmployeeMutation,
    };
}