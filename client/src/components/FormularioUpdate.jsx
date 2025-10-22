import React, { useEffect, useState } from "react";
import { RiEdit2Line } from "react-icons/ri";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";
import CodigoPaisNumero from "../utils/CodigoPais";
import { apellidoCompleto, nombreCompleto, telefonoCompleto } from "../hooks/nombresCompletos";

export default function FormularioUpdate() {
    const { user, setUser } = useAuth();
    const { actualizarPerfil } = useAuthApi();

    // Formulario unificado 
    const [form, setForm] = useState({
        nombreUno: user?.nombreUno ?? "",
        nombreDos: user?.nombreDos ?? "",
        apellidoUno: user?.apellidoUno ?? "",
        apellidoDos: user?.apellidoDos ?? "",
        cargo: user?.cargo ?? "",
        codigoPais: "",
        telefono: user?.telefono ?? "",
        emailNormalizado: user?.emailNormalizado ?? "",
        password: "",
        avatarUrl: user?.avatarUrl ?? ""
    })

   // Cargar el usuario inicial cuando cambie el usuario contexto
    useEffect(()=>{
        if(user){
            setForm((f) => ({
                ...f,
                nombreUno: user.nombreUno ?? "",
                nombreDos: user.nombreDos ?? "",
                apellidoUno: user.apellidoUno ?? "",
                apellidoDos: user.apellidoDos ?? "",
                cargo: user.cargo ?? "",
                codigoPais: user.codigoPais ?? "",
                telefono: user.telefono ?? "",
                emailNormalizado: user.emailNormalizado ?? "",
                avatarUrl: user.avatarUrl ?? "",
            }));
        }
    },[user, user?.nombreUno, user?.nombreDos, user?.apellidoUno, user?.apellidoDos, user?.cargo, user?.codigoPais, user?.telefono, user?.emailNormalizado, user?.avatarUrl]);

    const [avatar, setAvatar] = useState(null)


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
        
        formData.append("nombreUno", form.nombreUno);
        formData.append("nombreDos", form.nombreDos);
        formData.append("apellidoUno", form.apellidoUno);
        formData.append("apellidoDos", form.apellidoDos);
        formData.append("cargo", form.cargo);
        formData.append("codigoPais", form.codigoPais);
        formData.append("telefono", form.telefono);
        formData.append("emailNormalizado", form.emailNormalizado);

        console.log("avatar para enviar", avatar, "type", avatar?.type)

        if(avatar){
            formData.append("avatarUrl", avatar)
        }

        if (form.password && form.password.trim() != "") {
            formData.append("password", form.password);
        }


        try {
            const id = user?._id;

            const response = await actualizarPerfil(id, formData, {
                success: "Perfil actualizado con exito",
                errorTitle: "Error al actualizar el perfil",
            });
            console.log("enviando response", response)
            // la API devolvera el ususario actualizado en response.data.user
            const updatedUser = response?.datesToUodate
            if(updatedUser){
                //Actulizar contexto global
                setUser(updatedUser)
                // sincronizar el formulario con datos actualizados
                setForm((f) => ({
                    ...f,
                    nombreUno: updatedUser.nombreUno ?? f.nombreUno,
                    nombreDos: updatedUser.nombreDos ?? f.nombreDos,
                    apellidoUno: updatedUser.apellidoUno ?? f.apellidoUno,
                    apellidoDos: updatedUser.apellidoDos ?? f.apellidoDos,
                    cargo: updatedUser.cargo ?? f.cargo,
                    telefono: updatedUser.telefono ?? f.telefono,
                    emailNormalizado: updatedUser.emailNormalizado ?? f.emailNormalizado,
                    avatarUrl: updatedUser.avatarUrl ?? f.avatarUrl,
                    codigoPais: updatedUser.codigoPais ?? f.codigoPais

                }));
            }

            // test de preueba
            console.log("Perfil actualizado con exito", updatedUser)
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
                            alt={user.nombreUno}
                            className='w-20 h6 object-cover rounded-full'
                            />           : <img 
                            src="/avatarsinperfil.jpg"
                            alt={user.nombreUno}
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
                            {nombreCompleto(user)}
                        </p>
                    </div>
                    <div className="bg-gray-500 flex gap-2 p-1 rounded">
                        <span className="text-white font-bold">Apellidos:</span>
                        <p className="text-gray-100 uppercase">
                            {apellidoCompleto(user)}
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
                            {telefonoCompleto(user)}
                        </p>
                    </div>
                </div>
            </div>

          {/*Campos para actualizar datos usando form y setForm */}
          {/* Nombre completo */}
            <div className="flex flex-col gap-y-2 md:flex-row md:items-center mb-8">
                <div className="w-full md:w-1/4">
                    <label htmlFor="nombres" className="  text-white font-bold">
                        Nombres: <span className="text-red-500">*</span>
                    </label>
                </div>
                <div className="flex-1 flex items-center gap-4">
                    {/* Primer nombre */}
                    <div className="w-full">
                        <input
                            id="nombres"
                            name="nombreUno"
                            type="text"
                            placeholder="Primer Nombre"
                            aria-required="true"
                            className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                            onChange={(e) => setForm({ ...form,  nombreUno:  e.target.value})}
                        />
                    </div>
                    {/* Segundo nombre */}
                    <div className="w-full">
                        <input
                            id="nombre"
                            type="text"
                            className="w-full py-2 px-4 outline-none rounded-lg  bg-amber-50"
                            placeholder="Segundo Nombre"
                            name="nombre2"
                            onChange={(e) => setForm({...form, nombreDos: e.target.value})}
                        />
                    </div>
                </div>
            </div>
            {/* Apellidos */}
            <div className="flex flex-col gap-y-2 md:flex-row md:items-center mb-8">
                <div className="w-full md:w-1/4">
                    <label htmlFor="apellidos" className="  text-white font-bold">
                        Apellidos: <span className="text-red-500">*</span>
                    </label>
                </div>
                <div className="flex-1 flex items-center gap-4">
                    {/* Primer apellido */}
                    <div className="w-full">
                        <input
                            id="nombres"
                            name="apellidoUno"
                            type="text"
                            placeholder="Primer Apellido"
                            aria-required="true"
                            className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                            onChange={(e) => setForm({ ...form,  apellidoUno:  e.target.value})}
                        />
                    </div>
                    {/* Segundo apellido */}
                    <div className="w-full">
                        <input
                            id="nombre"
                            type="text"
                            className="w-full py-2 px-4 outline-none rounded-lg  bg-amber-50"
                            placeholder="Segundo Nombre"
                            name="apellidoDos"
                            onChange={(e) => setForm({...form, apellidoDos: e.target.value})}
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
                        className="w-full py-2 px-4  rounded-lg bg-amber-50 appearance-auto"
                        name="cargo"
                        onChange={(e) => setForm({...form, cargo: e.target.value})}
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
                        value={form.codigoPais}
                        onChange={(e) => setForm({...form, codigoPais: e.target.value})}
                        className="bg-transparent border-none text-sm focus:outline-none"
                    >
                        {CodigoPaisNumero.map((p) => (
                            <option key={p.value} value={p.value}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                    <input
                        type="text"
                        className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                        placeholder="Numero de contacto"
                        name="telefono"
                        onChange={(e) => setForm({...form, telefono: e.target.value})}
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
                        onChange={(e) => setForm({...form, emailNormalizado: e.target.value})}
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
                        onChange={(e) => setForm({...form, password: e.target.value})}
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
