import React from "react";
import { useState } from "react";
import {
  RiUserLine,
  RiMailLine,
  RiArchive2Fill,
  RiLockLine,
  RiEyeOffLine,
  RiEyeLine,
  
} from "react-icons/ri";
import { Link } from "react-router-dom";

export default function RegistreDemo() {
  const [showPassword, setShowPassword] = useState(false);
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
          <form className="mb-8">
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Nombre(s)"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
             <div className="relative mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Apellido(s)"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative mb-4">
              <RiArchive2Fill className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Cargo: Jefe/Tecnico"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative mb-4">
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Email"
                autoComplete="email"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative mb-4">
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type="text"
                placeholder="Confirmar_Email"
                autoComplete="email"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
           
            <div className="relative mb-4">
              <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                autoComplete="new-password"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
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
             {/*  Icono para mostrar/ocultar la contraseña */} 
            <div className="relative mb-4">
              <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirmar_Contraseña"
                autoComplete="current-password"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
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
                Registrarme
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

// como se debe usar para la api 

// import React, { useState } from "react";
// import { useAuthApi } from "./useAuthApi";

// function Login() {
//   const { loading, login } = useAuthApi();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const data = await login({ email, password }, {
//         success: "¡Bienvenido!",
//         errorTitle: "No se pudo iniciar sesión",
//       });
//       console.log("Usuario:", data);
//       // Aquí podrías guardar token, redirigir, etc.
//     } catch {
//       // Ya se mostró Swal desde el hook
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit}>
//       <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
//       <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" type="password" />
//       <button type="submit" disabled={loading}>{loading ? "Cargando..." : "Iniciar sesión"}</button>
//     </form>
//   );
// }