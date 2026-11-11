import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContexts";
import { useEmployeesQuery } from "./TanStack-Query/useEmployeesQuery";
import { useEmployeeMutation } from "./TanStack-Query/useEmployeeMutation";
import { showConfirmDialog, showErrorDialog } from "@/services/swal";
import { getAuthData, saveAuthData } from "@/utils/auth-storage";

// interface para el formulario
interface EmployeeFormProps {
    mode: "create" | "edit";
    employeeId: number | undefined;
    onCloseModal?: () => void;
}

// hook para el formulario de empleados
export function useEmployeeForm({ mode, employeeId, onCloseModal }: EmployeeFormProps) {
    // hooks de auth y TanStack Query
    const { user, setUser } = useAuth();
    const { data: employees } = useEmployeesQuery();
    const { createEmployeeMutation, updateEmployeeMutation } = useEmployeeMutation();

    // states
    const [form, setForm] = useState<Record<string, string | File | null>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);

    // Onchange para inputs
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // Onchange para files
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // Validar tamaño del archivo antes de seleccionar (máx 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB en bytes

        if (file && file.size > maxSize) {
            showErrorDialog(
                "Archivo demasiado grande",
                "El archivo excede el tamaño máximo permitido (5MB)."
            );
            e.target.value = ""; // Limpiar el input
            return;
        }

        if (file) {
            setAvatarFile(file);
            setForm((prev) => ({ ...prev, avatar: file }));
        }
    };

    // Cargar datos iniciales para modo editar
    useEffect(() => {
        if (mode === "edit" && employeeId) {
            const employeeToEdit =
                (user?.id === employeeId ? user : null) ||
                employees?.find((emp) => emp.id === employeeId);

            if (employeeToEdit) {
                setForm((prev) => {
                    // Evitar bucle infinito si los datos ya fueron cargados
                    if (
                        prev.email === employeeToEdit.email &&
                        prev.firstName === employeeToEdit.firstName &&
                        prev.firstLastName === employeeToEdit.firstLastName
                    ) {
                        return prev;
                    }

                    return {
                        firstName: employeeToEdit.firstName || "",
                        secondName: employeeToEdit.secondName || "",
                        firstLastName: employeeToEdit.firstLastName || "",
                        secondLastName: employeeToEdit.secondLastName || "",
                        email: employeeToEdit.email || "",
                        role: employeeToEdit.role || "",
                        telefono: employeeToEdit.telefono || "",
                        password: "",
                        avatar: employeeToEdit.avatar || "",
                    };
                });
            }
        }
    }, [mode, employeeId, user?.id, employees]);

    // Construcción de datos para el formulario
    const buildFormData = (): FormData | Record<string, string | File | null> => {
        const hasFile = form.avatar instanceof File;

        if (hasFile) {
            const formData = new FormData();
            Object.entries(form).forEach(([key, value]) => {
                if (value !== null && value !== "") {
                    formData.append(key, value);
                }
            });
            return formData;
        } else {
            const payload = { ...form };
            delete payload.avatar;
            return payload as Record<string, string>;
        }
    };

    // Función para limpiar formulario y cerrar modal
    const clearFormAndClosedModal = () => {
        setForm({});
        setAvatarFile(null);
        onCloseModal?.();
    };

    // Función para manejar el envío del formulario
    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Mensaje para confirmar la acción
        const confirmMessage = mode === "edit"
            ? "¿Estás seguro de actualizar el perfil?"
            : "¿Estás seguro de crear el empleado?";

        // Botón de confirmación                                    
        const confirmButton = mode === "edit" ? "Sí, actualizar" : "Sí, crear";

        // Mostrar diálogo de confirmación
        const result = await showConfirmDialog(confirmMessage, confirmButton);
        if (!result.isConfirmed) return;

        setLoading(true);
        try {
            const data = buildFormData();

            if (mode === "create") {
                await createEmployeeMutation.mutateAsync(data);
                clearFormAndClosedModal();
            } else if (employeeId) {
                const response = await updateEmployeeMutation.mutateAsync({
                    id: employeeId,
                    payload: data,
                });
                if (response?.user) {
                    const updatedUser = response.user;
                    if (user?.id === updatedUser.id) {
                        setUser({ ...user, ...updatedUser });
                        const currentAuth = getAuthData();
                        if (currentAuth) {
                            saveAuthData(
                                { ...user, ...updatedUser },
                                currentAuth.company,
                                currentAuth.subscription
                            );
                        }
                    }
                }
                clearFormAndClosedModal();
            }
        } catch (error) {
            console.error("Error en formulario de empleado:", error);
        } finally {
            setLoading(false);
        }
    };

    return {
        form,
        loading: loading || createEmployeeMutation.isPending || updateEmployeeMutation.isPending,
        avatarFile,
        handleInputChange,
        handleFileChange,
        handleFormSubmit,
    };
}
