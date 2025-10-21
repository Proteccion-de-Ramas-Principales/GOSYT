import React, { useState } from "react";
import { RiEdit2Line } from "react-icons/ri";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";
import CodigoPaisNumero from "../utils/CodigoPais";

export default function FormularioUpdate() {
    const { user } = useAuth();
    const { actualizarPerfil } = useAuthApi();
    const [avatar, setAvatar] = useState(null);
    const [nombre, setNombre] = useState(user ? user.nombre : "");
    const [apellido, setApellido] = useState(user ? user.apellido : "");
    const [cargo, setCargo] = useState(user ? user.cargo : "");
    const [codigoPais, setCodigoPais] = useState("");
    const [telefono, setTelefono] = useState(user ? user.telefono : "");
    const [emailNormalizado, setEmailNormalizado] = useState(user ? user.emailNormalizado : "");
    const [password, setPassword] = useState("");
    const id = user ? user._id : null;

    const numeroTelefonoCompleto = `${codigoPais} ${telefono}`.trim();
    

    // validar archivo avatar
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if(file){
            setAvatar(file)
        } else {
            setAvatar(null)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("me distes click");

        const formData = new FormData();
        
        formData.append("nombre", nombre);
        formData.append("apellido", apellido);
        formData.append("cargo", cargo);
        formData.append("telefono", numeroTelefonoCompleto);
        formData.append("emailNormalizado", emailNormalizado);

        console.log("avatar para enviar", avatar, "type", avatar?.type)

        if(avatar){
            formData.append("avatarUrl", avatar)
        }

        if (password && password.trim() != "") {
            formData.append("password", password)
        }

        const payload = formData;

        console.log("datos actalizar (formData entries): ", Array.from(payload.entries()));

        try {
            console.log("actualizando perfil");
            const response = await actualizarPerfil(id, payload, {
                success: "Perfil actualizado con exito",
                errorTitle: "Error al actualizar el perfil",
            });
            console.log("Perfil actualizado con exito", response);
        } catch (error) {
            console.error("Error al actualizar el perfil:", error);
        }
    };

    return (
    <>
      {/* // Formulario para editar el perfil */}
        <form onSubmit={handleSubmit} className="max-[640px]:flex max-[640px]:flex-col max-[640px]:p-4">
            {/* // Avatar carga de imagen y Descricion de perfil */}
            <div className="flex items-center mb-8 max-[640px]:flex-col ">
                <div className="w-1/4">
                    <p className="text-white font-bold">
                        Avatar
                    </p>
                </div>
                <div className="flex-1 max-[640px]:m-auto">
                    <div className="relative mb-2">
                        {
                            user.avatarUrl ? <img 
                            src={user.avatarUrl}
                            alt={user.nombre}
                            className='w-20 h6 object-cover rounded-full'
                            />           : <img 
                            src="/avatarsinperfil.jpg"
                            alt={user.nombre}
                            className='w-30 h6 object-cover rounded-full'/>
                        }
                        <label
                            htmlFor="avatar"
                            className="absolute bg-secondary-100 p-2 rounded-full hover:cursor-pointer -top-2 left-24"
                        >
                            <RiEdit2Line />
                        </label>
                        <input 
                            type="file" 
                            id="avatar" 
                            name="avatarUrl"  
                            onChange={handleFileChange}
                            className="hidden"  />
                    </div>
                        <p className="text-gray-100 text-sm">file types: png, jpg, jpeg.</p>
                </div>

                {/* Card Datos existentes */}
                <div className=" bg-gray-600 w-1/2  flex flex-col gap-1 p-4 rounded-lg max-[640px]:w-full max-[640px]:p-2 mt-2">
                    <div className=" bg-gray-500 flex gap-2 p-1 rounded ">
                        <span className=" text-white font-bold">Nombres:</span>
                        <p className="text-gray-100 uppercase">
                            {user ? user.nombre : "No disponible"}
                        </p>
                    </div>
                    <div className="bg-gray-500 flex gap-2 p-1 rounded">
                        <span className="text-white font-bold">Apellidos:</span>
                        <p className="text-gray-100 uppercase">
                            {user ? user.apellido : "No disponible"}
                        </p>
                    </div>
                    <div className="bg-gray-500 flex gap-2 p-1 rounded">
                        <span className="text-white font-bold">Cargo:</span>
                        <p className="text-gray-100 uppercase">{user ? user.cargo : "No disponible"}</p>
                    </div>
                    <div className="bg-gray-500 flex gap-2 p-1 rounded">
                        <span className="text-white font-bold">Correo electronico:</span>
                        <p className="text-gray-100 uppercase">
                            {user ? user.emailNormalizado : "No disponible"}
                        </p>
                    </div>
                    <div className="bg-gray-500 flex gap-2 p-1 rounded">
                        <span className=" text-white font-bold">Telefono:</span>
                        <p className=" text-gray-100 uppercase">
                            {user ? user.telefono : "No disponible"}
                        </p>
                    </div>
                </div>
            </div>

          {/*Campos para actualizar datos */}
          {/* Nombre completo */}
            <div className="flex flex-col gap-y-2 md:flex-row md:items-center mb-8">
                <div className="w-full md:w-1/4">
                    <p className=" text-white font-bold">
                        Nombre completo <span className="text-red-500">*</span>
                    </p>
                </div>
                <div className="flex-1 flex items-center gap-4">
                    <div className="w-full">
                        <input
                            type="text"
                            className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                            placeholder="Nombre(s)"
                            name="nombre"
                            onChange={(e) => setNombre(e.target.value)}
                        />
                    </div>
                    <div className="w-full">
                        <input
                            type="text"
                            className="w-full py-2 px-4 outline-none rounded-lg  bg-amber-50"
                            placeholder="Apellido(s)"
                            name="apellido"
                            onChange={(e) => setApellido(e.target.value)}
                        />
                    </div>
                </div>
            </div>

          {/* Cargo dentro de la empresa */}
            <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                    <p className="text-white font-bold">
                        Cargo dentro de la empresa
                        <span className="text-red-500">*</span>
                    </p>
                </div>
                <div className="flex-1">
                    <select
                        className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50 appearance-none"
                        name="cargo"
                        onChange={(e) => setCargo(e.target.value)}
                    >
                        <option value="jefe">Jefe</option>
                        <option value="tecnico">Tecnico</option>
                    </select>
                </div>
            </div>

          {/* Numero de contacto */}
            <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                    <p className="text-white font-bold">
                        Número de contacto
                        <span className="text-red-500">*</span>
                    </p>
                </div>
                <div className="flex-1">
                    <select
                        aria-label="Codigo Pais"
                        name="codigoPais"
                        value={codigoPais}
                        onChange={(e) => setCodigoPais(e.target.value)}
                        className="bg-transparent border-none text-sm focus:outline-none"
                    >
                        {CodigoPaisNumero.map((p) => (
                            <option key={p.value} value={p.value}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                    <input
                        type="number"
                        className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                        placeholder="Numero de contacto"
                        name="telefono"
                        onChange={(e) => setTelefono(e.target.value)}
                    />
                </div>
            </div>

          {/* Correo electronico */}
            <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                    <p className="text-white font-bold">Cambiar Correo electronico 
                        <span className="text-red-500">*</span>
                    </p>
                </div>
                <div className="flex-1">
                    <input
                        type="email"
                        className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                        placeholder="Correo electronico"
                        name="emailNormalizado"
                        autoComplete="email"
                        onChange={(e) => setEmailNormalizado(e.target.value)}
                    />
                </div>
            </div>

          {/* contraseña */}
            <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                    <p className="text-white font-bold">Cambiar contraseña
                        <span className="text-red-500">*</span>
                    </p>
                </div>
                <div className="flex-1">
                    <input
                        type="password"
                        className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                        placeholder="Cambiar contraseña"
                        name="password"
                        autoComplete="current-password"
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
            </div>

            <hr className="my-8 border-gray-500/30" />

          {/* Boton Guardar enviar cambios */}
            <div className="flex justify-end">
                <button
                    className="bg-green-500 text-gray-50 font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
                    type="submit"
                >
                    Guardar
                </button>
            </div>
        </form>
    </>
    );
}
