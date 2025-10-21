import React from "react";
import { useState } from "react";
import { useAuthApi } from "../hooks/UseAuthApi";
import {
  RiUserLine,
  RiMailLine,
  RiArchive2Fill,
  RiLockLine,
  RiEyeOffLine,
  RiEyeLine,
  RiAccountPinCircleLine,
  RiImageCircleLine
  
} from "react-icons/ri";
import { Link } from "react-router-dom";
import CodigoPaisNumero  from "../utils/CodigoPais";

export default function RegistreDemo() {

  const [showPassword, setShowPassword] = useState(false);
  const {loading, registrar} = useAuthApi();
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [cargo, setCargo] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [telefono, setTelefono] = useState("")
  const [codigoPais, setCodigoPais] = useState("+57")
  const [emailNormalizado, setEmailNormalizado] = useState("");
  const [confirmEmail , setConfirmEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

   // manejo de archivo avatar
    const handleFileChange = (e) => {
      const file = e.target.files?.[0];
      if(file){
        setAvatar(file);
      }else {
        setAvatar(null)
      }
    }
  // enviando datos al backkend
  const handleSubmit = async (e) => {
    e.preventDefault();

    const numeroTelelefonoCompleto = `${codigoPais} ${telefono}`.trim();
    console.log("me distes clik")

    const formData = new FormData();

    //construccion de formData
    formData.append("nombre", nombre);
    formData.append("apellido", apellido);  
    formData.append("cargo", cargo);  
    formData.append("telefono", numeroTelelefonoCompleto);  
    formData.append("emailNormalizado", emailNormalizado);  
    formData.append("confirmEmail", confirmEmail);  
    formData.append("password", password);  
    formData.append("confirmPassword", confirmPassword); 

    // avatar Opcional
    if(avatar){
      formData.append("avatarUrl", avatar);
    }
    
    const data = await registrar (
      formData,
      {
        success: ` ${nombre} Te registrastes con exito disfruta del demo de Gosyt`,
        errorTitle : "Error en el Resgistro"

      }
    );

    console.log("Registro", data)
  }

  return (
    <>
        <div className=" bg-blue-400 text-white p-6 rounded-lg shadow-md mt-10 mb-10 mx-2 w-auto text-center max-[1000px]:text-sm">
          <h1 className="text-2xl font-bold mb-2 tracking-[5px]">
            Prueba la Demo de  <span className="text-primary">14 Dias </span>
            para gestionar Todas las ordenes de trabajo desde un solo lugar.
            Asigna tareas en segundos y lleva el control de tus técnicos en tiempo real.
          </h1>
        </div>
      <section className=" flex items-center justify-center  p-6 rounded-lg shadow-md mt-10 mb-10 w-auto gap-20 max-[1000px]:flex-col max-[1000px]:flex-reverse">
        <div className="bg-blue-400 p-8 rounded-xl shadow-2xl w-auto ">
            {/* Título del formulario de registro */}
            <h2 className="text-3xl text-center uppercase font-bold tracking-[5px] mb-8">
              Crear<span className="text-primary">Demo</span>
            </h2>
          {/* Formulario de registro */}  
          <form className="mb-8" onSubmit={handleSubmit}>
            {/* Solicitud de Nombres */}
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Nombre(s)"
                onChange={(e) => setNombre(e.target.value)}
                name="nombre"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Apellidos */}
            <div className="relative mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Apellido(s)"
                onChange={(e) => setApellido(e.target.value)}
                name="apellido"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Cargo Jefe/Tecnico */}
            <div className="relative mb-4">
              <RiArchive2Fill className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Cargo: Jefe/Tecnico"
                onChange={(e) => setCargo(e.target.value)}
                name="cargo"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Avatar*/}
            <div className="relative mb-4">
              <RiImageCircleLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="file"
                placeholder="Avatar"
                onChange={handleFileChange}
                name="avatarUrl"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Numero Telefono */}
            <div className="relative mb-4">
              <RiAccountPinCircleLine className=" absolute top-12 -translate-y-1/2 left-2 text-black
              "/>
              <select 
                aria-label="Codigo Pais"
                name="codigoPais"
                value={codigoPais}
                onChange={(e) => setCodigoPais(e.target.value)}
                className="bg-transparent border-none text-sm focus:outline-none"
              >
                {
                  CodigoPaisNumero.map((p) =>(
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))
                }
              </select>
              <input
                type="tel"
                placeholder="Numero contacto"
                inputMode="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                name="numeroTelefono"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Email */}
            <div className="relative mb-4">
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Email"
                autoComplete="email"
                onChange={(e) => setEmailNormalizado(e.target.value)}
                name="emailNormalizado"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de confirmar Email */}
            <div className="relative mb-4">
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Confirmar_Email"
                autoComplete="email"
                onChange={(e) => setConfirmEmail(e.target.value)}
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Password */}
            <div className="relative mb-4">
              <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                autoComplete="new-password"
                onChange={(e) => setPassword(e.target.value)}
                name="password"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
              {/*  Icono para mostrar/ocultar la contraseña */} 
              {
                showPassword ? (
                  <RiEyeOffLine
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 -translate-y-1/2 right-2 hover:cursor-pointer text-black"
                  />
                ):(
                  <RiEyeLine
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 -translate-y-1/2 right-2 hover:cursor-pointer text-black"
                  />    
                )      
              } 
            </div>
            {/* Solicitud confirmacion de password */} 
            <div className="relative mb-4">
              <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirmar_Contraseña"
                autoComplete="current-password"
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
              {/*  Icono para mostrar/ocultar la contraseña */} 
              {
                showPassword ? (
                  <RiEyeOffLine 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 -translate-y-1/2 right-2 hover:cursor-pointer text-black" />
                ): (
                  <RiEyeLine
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 -translate-y-1/2 right-2 hover:cursor-pointer text-black" />
                )
              }
            </div>
            <div>
              <button
                type="submit"
                className="bg-blue-600 text-white font-bold uppercase text-sm w-full py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                { loading ? " Esperando..." : "Registrame" }
              </button>
            </div>       
          </form>
          <span className="flex items-center justify-center gap-2">
            ¿Ya tienes una cuenta Demo?{" "}
            <Link
              to="/login"
              className="font-bold hover:text-gray-100 transition-colors"
            >
              Ingresa
            </Link>
          </span>
        </div>



        <div className=" w-auto  mb-6 block text-center bg-amber-200">
            <img
              src="https://img.freepik.com/vector-premium/gerentes-supervisores-personal-oficina-sala-reuniones-personajes-dibujos-animados-3d_94753-877.jpg"
              alt="Imagen de registro"
              className="rounded-lg w-auto  lg:h-[650px] object-cover max-[1000px]:hidden"
            />
        </div>
      </section>
    </>
  );
}

