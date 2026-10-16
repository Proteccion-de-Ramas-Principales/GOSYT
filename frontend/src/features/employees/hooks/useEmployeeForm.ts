import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContexts";
import { useEmployees } from "@/hooks/useEmployees";
import { showConfirmDialog, showErrorDialog } from "@/services/swal";
import { getAuthData, saveAuthData } from "@/utils/auth-storage";

// interface para el formulario
interface EmployeeFormProps {
    mode: "create" | "edit";
    employeeId: number | undefined;
    onCloseModal?: () => void;
};

// hook para el formulario de empleados
export function useEmployeeForm({ mode, employeeId, onCloseModal }: EmployeeFormProps) {
    // hooks de auth y servicios
    const { employees, user, setEmployees, setUser } = useAuth();
    const { createEmployee, updateEmployee } = useEmployees();

    // states
    const [form, setForm] = useState<Record<string, string | File | null>>({})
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
        if (mode === "edit" && employeeId && employees) {
            const employeeToEdit = employees.find((emp) => emp.id === employeeId);
            if (employeeToEdit) {
                setForm({
                    firstName: employeeToEdit.firstName || "",
                    secondName: employeeToEdit.secondName || "",
                    firstLastName: employeeToEdit.firstLastName || "",
                    secondLastName: employeeToEdit.secondLastName || "",
                    email: employeeToEdit.email || "",
                    role: employeeToEdit.role || "",
                    telefono: employeeToEdit.telefono || "",
                    password: "",
                    avatar: employeeToEdit.avatar || "",
                })
            } else {
                setForm({});
            }
        }
    }, [mode, employeeId, employees]);

    //Contruccion de datos para el formulario
    const buildFormData = (): FormData | Record<string, string | File | null> => {

        const hasFile = form.avatar instanceof File;


        if (hasFile) {
            const formData = new FormData();

            Object.entries(form).forEach(([Key, value]) => {
                if (value !== null && value !== "") {
                    formData.append(Key, value);
                }
            })
            return formData;
        } else {
            const payload = { ...form };
            delete payload.avatar;
            return payload as Record<string, string>;
        }
    }

    // funcion para limpiar formulario y cerrar modal
    const clearFormAndClosedModal = () => {
        setForm({});
        setAvatarFile(null);
        onCloseModal?.();
    };

    // Funcion para manejar el envio del formulario
    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
 
        e.preventDefault();

        // Mensaje para confirmar la accion
        const confirmMessage = mode === "edit"
            ? "¿Estas seguro de actualizar el perfil?"
            : "¿Estas seguro de crear el empleado?";

        // Boton de confirmacion                                    
        const confirmButton = mode === "edit" ? "Si, actualizar!" : "Si, Crear!";

        // Mostrar dialogo de confirmacion y esperar la respuesta del usuario
        const result = await showConfirmDialog(confirmMessage, confirmButton);

        // Si el usuario no confirma, retornar
        if (!result.isConfirmed) return;

        // Si el usuario confirma, establecer loading en true y seguir con la logica
        setLoading(true);
        try {
            const data = buildFormData();

            if (mode === "create") {
                const response = await createEmployee(data);
                if (response?.user) clearFormAndClosedModal();
            } else {
                const response = await updateEmployee(employeeId, data);
                if (response?.user) {
                    const updatedUser = response.user;

                    // Actualizar el array de empleados en el contexto
                    setEmployees(employees.map((emp) =>
                        emp.id === updatedUser.id ? { ...emp, ...updatedUser } : emp
                    ));

                    // Si el empleado editado es el propio usuario logueado, actualizar user también
                    if (user?.id === updatedUser.id) {
                        setUser({ ...user, ...updatedUser });
                        // Sincronizar localStorage
                        const currentAuth = getAuthData();
                        if (currentAuth) {
                            saveAuthData(
                                { ...user, ...updatedUser },
                                currentAuth.company,
                                currentAuth.subscription
                            );
                        }
                    }

                    clearFormAndClosedModal();
                }
            }

        } finally {
            setLoading(false);
        }
    };

    return {
        form,
        loading,
        avatarFile,
        handleInputChange,
        handleFileChange,
        handleFormSubmit
    };
};
