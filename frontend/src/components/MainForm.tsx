
import React, { useEffect, useState } from "react"
import { INPUT_CONFIG } from "../constants/inputConfing";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";
import { Iuser } from "../types/auth"
import Swal from "sweetalert2";



interface FormEmpleadoProps {
    //     id?: string;
    // initialData?: Record<string, any>  | null; //Datos iniciales (opcional)
    //     onSubmit: (data: FormData | Record<string, any>) => Promise<void>; //funcion externa para enviar los datos
    mode?: "create" | "edit";  // modo del formulario
    employeeId?: string;
    onCloseModal?: () => void;
}


export function MainForm({ mode = "create", employeeId, onCloseModal }: FormEmpleadoProps) {


    const { employess, setEmployess } = useAuth();
    const { updateProfile, registerEmployee } = useAuthApi();
    const [form, setForm] = useState<Record<string, string | File | null>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);


    // Crear el evento Onchange que utilizara cada input para obtener nombre:valor
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // Crear el evento change de files para avatar 
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setForm((prev) => ({ ...prev, avatar: file }));
        }
    };

    // Cargar los datos inciales si los hay (para modo editar)
    useEffect(() => {
        if (mode === "edit" && employeeId && employess) {
            // 1. Buscar el empleado en la lista de empleados
            const employeeToEdit = employess.find((emp) => emp._id === employeeId)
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
    }, [employeeId, employess, mode]);

    //Funcion para la actualizacion de Empleados
    const updatedEmployeeInList = (updatedUser: Iuser) => {
        const updatedEmployees = employess.map((emp) => emp._id === employeeId ? updatedUser : emp);
        setEmployess(updatedEmployees);
    }

    // Construccion de datos recoleccion.
    const buildFormData = (): FormData | Record<string, string | File | null> => {
        const hisFile = form.avatar instanceof File;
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


    // logica para enviar datos en modo create y edit

    const handleSubmit = async (e: React.FormEvent) => {

        if (mode === "edit") {
            e.preventDefault();
            console.log("entramos en actualizar")
            Swal.fire({
                title: "¿Estas seguro de actualizar el perfil?",
                text: "No podrás revertir esto!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Sí, actualizar!",
            }).then(async (result) => {
                if (result.isConfirmed) {
                    setLoading(true);
                    console.log("entramos en actualizar");
                    try {
                        const data = buildFormData();
                        const id = employeeId;
                        if (!id) throw new Error("El Usuario no existe")

                        if (data instanceof FormData) {
                            const response = await updateProfile(id, data, {
                                success: "Perfil Actualizado",
                                errorTitle: "Error al actualizar perfil"
                            });
                            if (response?.user) {
                                updatedEmployeeInList(response.user);
                                if (onCloseModal) {
                                    console.log("llamando a oncloseModal")
                                    onCloseModal();
                                }
                            };
                        } else {
                            const response = await updateProfile(id, data, {
                                success: "Perfil Actualizado",
                                errorTitle: "Error al actualizar perfil"
                            });
                            if (response?.user) {
                                updatedEmployeeInList(response.user);
                                if (onCloseModal) {
                                    console.log("llamando a oncloseModal")
                                    onCloseModal();
                                }
                            }
                        }
                    } catch (error) {
                        console.log("error al enviar formulario");
                        console.error("Error al enviar formulario:", error);
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: "Error al enviar formulario",
                        });
                    } finally {
                        setLoading(false);
                        setForm({});

                    }
                }
            });
        } else if (mode === "create") {

            e.preventDefault();
            console.log("estado actual de form", form)

            Swal.fire({
                title: "¿Estas seguro de crear el empleado?",
                text: "No podrás revertir esto!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Sí, crear!",
            }).then(async (result) => {
                if (result.isConfirmed) {
                    setLoading(true);
                    console.log("entramos en crear");
                    try {
                        const data = buildFormData();
                        if (data instanceof FormData) {
                            for (let par of data.entries()) {
                                console.log("for", par[0], par[1])
                            }
                            const response = await registerEmployee(data, {
                                success: "Empleado Creado",
                                errorTitle: "Error al crear empleado"
                            });

                            console.log("respuesta del servidor desde el frotend: ", response)
                            if (response) {
                                setEmployess([...employess, response]);
                                setForm({});
                                setAvatarFile(null);
                            }

                        } else {
                            const response = await registerEmployee(data, {
                                success: "Empleado Creado",
                                errorTitle: "Error al crear empleado"
                            });
                            console.log("respuesta del servidor desde el frontend: ", response)
                            // Agregar el nuevo empleado a la lista existente
                            if (response) {
                                setEmployess([...employess, response]);
                                // Limpiar el formulario después de crear
                                setForm({});
                                setAvatarFile(null);
                            }
                        }

                    } catch (error) {
                        console.log("Error al enviar formulario");
                        console.error("Error al enviar formulario:", error);
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: "Error al enviar formulario",
                        });

                    } finally {
                        setLoading(false);
                    }
                }
            });
        }
    }

    return (
        <form onSubmit={handleSubmit} className=" w-[80%] m-auto  grid bg-white shadow-lg p-4 rounded-2xl grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">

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
            <button className="bg-red-300 text-gray-800 font-bold cursor-pointer w-1xl">
                {
                    mode == "create" ? "Crear Empleado" : "Actualizar Empleado"
                }
            </button>
        </form>
    )
}
