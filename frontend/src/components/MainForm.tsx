
import React, { useEffect, useState } from "react"
import { INPUT_CONFIG } from "../constants/inputConfing";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";



interface FormEmpleadoProps {
    //     id?: string;
    // initialData?: Record<string, any>  | null; //Datos iniciales (opcional)
    //     onSubmit: (data: FormData | Record<string, any>) => Promise<void>; //funcion externa para enviar los datos
    mode?: "create" | "edit";  // modo del formulario
}


export function MainForm({ mode = "create" }: FormEmpleadoProps) {


    const { user, setUser, employess, setEmployess } = useAuth();
    const { updateProfile, registerEmployee } = useAuthApi();
    const [form, setForm] = useState<Record<string, string | File | null>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);


    // Crear el evento Onchange que utilizara cada input para obtenre nombre:valor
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
    if (mode == "edit") {
        useEffect(() => {
            if (user) {
                setForm({
                    id: user?._id || "",
                    firstName: user?.firstName || '',
                    secondName: user?.secondName || '',
                    firstLastName: user?.firstLastName || '',
                    secondLastName: user?.secondLastName || '',
                    // NO cargar email ni password para que aparezcan vacíos
                    email: '',
                    role: user?.role || '',
                    telefono: user?.telefono || '',
                    password: '',
                    avatar: user?.avatar || null,
                })
            }
        }, [user]);
    }

    // Carga de datos recoleccion
    const builFormData = (): FormData | Record<string, string | File | null> => {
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
            return payload;
        }
    }


    // logica para enviar datos

    const handleSubmit = async (e: React.FormEvent) => {

        if (mode === "edit") {
            e.preventDefault();
            setLoading(true);
            console.log("entramos en actualizar")
            try {
                const data = builFormData();
                const id = user?._id;
                if (!id) throw new Error("El Usuario no esta Autenticado")

                if (data instanceof FormData) {
                    const response = await updateProfile(id, data, {
                        success: "Perfil Actualizado",
                        errorTitle: "Error al actualizar perfil"
                    });
                    if (response?.user) setUser(response.user);
                } else {
                    const response = await updateProfile(id, data, {
                        success: "Perfil Actualizado",
                        errorTitle: "Error al actualizar perfil"
                    });
                    if (response?.user) setUser(response.user);

                }

            } catch (error) {
                console.log("error al enviar formulario")
            } finally {
                setLoading(false)
            }
        } else {

            e.preventDefault();
            console.log("estado actual de form", form)


            try {
                const data = builFormData();
                console.log("Datos contruidos: ", data)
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
                console.log("Error al enviar formulario")
                console.log("se recibio datos", builFormData())

            } finally {
                setLoading(false);
            }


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
            <button className={`bg-red-300 text-gray-800 font-bold cursor-pointer w-1xl ${loading ? "opacity-50 cursor-not-allowed" : ""} `}>
                {
                    loading ? "Enviando" : mode == "create" ? "Crear Empleado" : "Actualizar Empleado"
                }
            </button>
        </form>
    )
}
