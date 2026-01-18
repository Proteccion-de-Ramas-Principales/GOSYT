
import React, { useEffect, useState } from "react";
import { INPUT_CONFIG } from "../constants/inputConfing";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";
import { Iuser } from "../types/auth"
import { showConfirmDialog, showErrorDialog } from "@/services/swalAlert";




interface FormEmpleadoProps {
    //     id?: string;
    // initialData?: Record<string, any>  | null; //Datos iniciales (opcional)
    //     onSubmit: (data: FormData | Record<string, any>) => Promise<void>; //funcion externa para enviar los datos
    mode?: "create" | "edit";  // modo del formulario
    employeeId?: string;
    onCloseModal?: () => void;
    className?: string;
}


export function MainForm({ mode = "create", employeeId, onCloseModal, className }: FormEmpleadoProps) {


    const { user, employees, setEmployees, setUser } = useAuth();
    const { updateProfile, registerEmployee } = useAuthApi();
    const [form, setForm] = useState<Record<string, string | File | null>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);


    // Crear el evento Onchange que utilizara cada input para obtener nombre:valor
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setForm((prev: any) => ({ ...prev, [name]: value }));
    };

    // Crear el evento change de files para avatar 
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setForm((prev: any) => ({ ...prev, avatar: file }));
        }
    };

    // Cargar los datos inciales si los hay (para modo editar)
    useEffect(() => {
        if (mode === "edit" && employeeId && employees) {
            // 1. Buscar el empleado en la lista de empleados
            const employeeToEdit = employees.find((emp) => emp._id === employeeId)
            if (employeeToEdit) {
                setForm({
                    firstName: employeeToEdit.firstName || '',
                    secondName: employeeToEdit.secondName || '',
                    firstLastName: employeeToEdit.firstLastName || '',
                    secondLastName: employeeToEdit.secondLastName || '',
                    // NO cargar email ni password para que aparezcan vacíos
                    email: employeeToEdit.email || '',
                    role: employeeToEdit.role || '',
                    telefono: employeeToEdit.telefono || '',
                    password: '',
                    avatar: employeeToEdit.avatar || null,
                })
            }
        } else {
            setForm({});
        }
    }, [employeeId, employees, mode]);

    //Funcion para la actualizacion de Empleados de la lista
    const updatedEmployeeInList = (updatedUser: Iuser) => {
        const updatedEmployees = employees.map((emp) => emp._id === employeeId ? updatedUser : emp);
        setEmployees(updatedEmployees);

        //  Si el usuario actualizado es el mismo que el usuario logeado, actualizar el usuario 
        if (employeeId === user?._id) {
            setUser(updatedUser);
            // Actualizar el usuario en el localStorage
            localStorage.setItem("user", JSON.stringify(updatedUser));
        }
    }

    // Construccion de datos recoleccion.
    const buildFormData = (): FormData | Record<string, string | File | null> => {

        const hisFile = form.avatar instanceof File;
        // Si el avatar es un archivo, crear un FormData
        if (hisFile) {
            const formData = new FormData;
            Object.entries(form).forEach(([key, value]) => {
                if (value !== null && value !== "") {
                    formData.append(key, value as any);
                }
            });

            return formData;

        } else {
            const payload = { ...form };
            delete payload.avatar;
            return payload as Record<string, string>;
        }
    }

    // Helper funcion para limpiar el formulario y cerrrar modal
    const clearFormAndCloseModal = () => {
        setForm({});
        setAvatarFile(null);
        onCloseModal?.();
    }


    // logica para enviar datos en modo create y edit

    const handleFormSubmit = async (e: React.FormEvent) => {

        e.preventDefault();
        // Mensaje de confirmacion
        const confirmMessage = mode === "edit"
            ? "¿Estas seguro de actualizar el perfil?"
            : "¿Estas seguro de crear el empleado?";
        // Boton de confirmacion                                    
        const confirmButton = mode === "edit" ? "Si, actualizar!" : "Si, Crear!";
        // Mostrar dialogo de confirmacion
        const result = await showConfirmDialog(confirmMessage, confirmButton);
        // Si el usuario no confirma, retornar
        if (!result.isConfirmed) return;

        // Si el usuario confirma, establecer loading en true y seguir con la logica
        setLoading(true);

        try {
            // Construir los datos de formulario
            const data = buildFormData();
            // Si el modo es edit, actulizar el perfil
            if (mode === "edit") {
                // Si el id no existe, retornar
                const id = employeeId;
                if (!id) throw new Error("El usuario no existe");
                // Si el id existe, utilizar la funcion updateProfile para actualizar el perfil
                const response = await updateProfile(id, data, {
                    success: "Perfil actualizado exitosamente",
                    errorTitle: "Error al actualizar el perfil",
                });
                // Si la respuesta tiene un usuario, actualizar la lista de empleado y cerrar el modal
                console.log("response desde mainform edit perfil:", response?.user)
                if (response?.user) {
                    updatedEmployeeInList(response.user);
                    clearFormAndCloseModal();
                };
                // Si el modo es create, crear el empleado
            } else {
                // para depurar el formulario si tiene todos los datos en modo desarollo
                if (data instanceof FormData) {
                    for (const [key, value] of data.entries()) {
                        console.log("key: ", key + "value: ", value);
                    };
                };
                // Si el modo es create, utilizar la funcion registerEmployee para crear el empleado
                const response = await registerEmployee(data, {
                    success: "Empleado creado exitosamente",
                    errorTitle: "Error al crear el empleado",
                });
                // Si la respuesta tiene un usuario, agregarlo a la lista de empleados y cerrar el modal
                console.log("response desde mainform create perfil:", response.user);
                if (response?.user) {
                    setEmployees([...employees, response.user]);
                    clearFormAndCloseModal();
                };

            };

        } catch (error: any) {
            console.error("Error al enviar formulario: ", error);
            showErrorDialog(
                "problema"
                , mode === "edit" ? `${error.message}` : error.message
            );
        } finally {
            setLoading(false);
        };
    };

    return (

        <form onSubmit={handleFormSubmit} className={className ? `${className}` : ` w-[80%] m-auto  grid bg-white shadow-lg p-4 rounded-2xl grid-cols-2 md:grid-cols-2 gap-x-10 gap-y-6`}>

            {/**Input Dinamicos */}
            {Object.values(INPUT_CONFIG)
                .filter((input) => input.name !== "avatar")
                .map((input) => (
                    <div key={input.name} className="flex flex-col">
                        <label htmlFor={input.name} className="text-gray-500 font-semibold mb-1 flex items-center gap-1">
                            {input.label} <span className="text-red-500">*</span>
                        </label>
                        <input
                            id={input.name}
                            type={input.type}
                            name={input.name}
                            placeholder={input.placeholder}
                            required={input.required}
                            value={form[input.name] as string || ""}
                            autoComplete={input.name == "password" ? "new-password" : "off"}
                            onChange={handleChange}
                            className="p-3 bg-amber-50 rounded-lg text-gray-800 border border-transparent focus:border-amber-500 focus:ring-2 focus:ring-green-600 transition-all placeholder:text-gray-300"
                        />
                    </div>
                ))
            }
            <div className="flex flex-col">
                <label
                    htmlFor="avatar"
                    className="text-gray-500 font-semibold mb-1 flex items-center gap-1"
                >
                    foto perfil
                </label>
                <input
                    id="avatar"
                    type="file"
                    name="avatar"
                    onChange={handleFileChange}
                    className="p-3 bg-amber-50 rounded-lg text-gray-800 border border-transparent focus:border-amber-500 focus:ring-2 focus:ring-green-600 transition-all placeholder:text-gray-300"
                />
            </div>
            <button className="bg-red-400 text-gray-800 px-6 rounded-lg font-bold cursor-pointer w-1xl">
                {
                    mode == "create" ? "Crear Empleado" : "Actualizar Empleado"
                }
            </button>
        </form>

    )
}
