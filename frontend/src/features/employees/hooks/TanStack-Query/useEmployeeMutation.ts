import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthApi } from "@/features/auth/api/useAuthApi";
import { employeesKeys } from "@/lib/queryKeys";


export function useEmployeeMutation() {

    const queryClient = useQueryClient();
    const { registerEmployeesMassive, registerEmployee } = useAuthApi();

    // 1. Mutación para Carga Masiva (Excel / CSV)
    const uploadMassiveMutation = useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append("file", file);
            return await registerEmployeesMassive(formData, {
                success: "Archivo procesado exitosamente",
                errorTitle: "Error al cargar plantilla de empleados",
            });
        },
        onSuccess: () => {
            // Invalida el caché de empleados para sincronizar en tiempo real
            queryClient.invalidateQueries({ queryKey: employeesKeys.all });
        },
    });
    // 2. Mutación para Crear un Empleado Manualmente (Formulario)
    const createEmployeeMutation = useMutation({
        mutationFn: async (payload: FormData | Record<string, any>) => {
            return await registerEmployee(payload, {
                success: "Empleado registrado exitosamente",
                errorTitle: "Error al registrar empleado",
            });
        },
        onSuccess: () => {
            // Invalida el caché para que el nuevo empleado aparezca al instante
            queryClient.invalidateQueries({ queryKey: employeesKeys.all });
        },
    });
    return {
        uploadMassiveMutation,
        createEmployeeMutation,
    };
}