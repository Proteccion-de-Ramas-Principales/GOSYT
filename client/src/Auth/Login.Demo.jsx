import React from 'react'
import Footer from '../components/Home/Footer';
import {RiMailLine, RiLockLine, RiEyeOffLine, RiEyeLine} from "react-icons/ri";
import {  Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuthApi } from '../hooks/UseathApi';
import { useAuth } from '../contexts/AuthContexts';


export default function LoginDemo() {
  const {isAuthenticated, setToken, setUser} = useAuth() || {isAuthenticated: false}
  const {loading, login} = useAuthApi();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {  
    e.preventDefault();  

    try {  
      // hook useAuthApi devuelve la data de la respuesta en caso de éxito  
      const data = await login({ email, password }, {  
        success: "Bienvenido",  
        errorTitle: "No se pudo Iniciar sesion"  
      });  
      console.log("LOGIN", data);  
      // enviando token al localstorage para que este disponible para el AuthContext
      if(data?.token){
        console.log("enviando token", data.token)
        localStorage.setItem("token", data.token)
        setToken(data.token);
      
      }
      // enviando ususario parseado al localstorage para que este disponible para el AuthConstext
      if(data?.usuario){
        console.log("enviando usuario", data.usuario)
        localStorage.setItem("user", data.usuario)
        setUser(data.usuario);
      
      }
      
      navigate("/perfildemo", {replace: true})
    } catch (err) {  
      // Aquí puedes dejar un manejo de error visual si lo prefieres  
      console.error("Error de login", err);  
    }  
  };  


  // Redirección automática si ya está autenticado  
  useEffect(() => {  
    if (isAuthenticated ) {  
      navigate("/perfildemo", { replace: true }); 

    }  
  }, [isAuthenticated, navigate]);  



  return (
    <>
        <div className='min-h-screen overflow-hidden'>
          {/** seccion Titulo principal Demo */}
            <div className=" lg:h-30 md:h-25 bg-blue-400 text-white p-6 rounded-lg shadow-md mt-5 mx-2 text-center">
              <h1 className="lg:text-2xl md:text-[17px] font-bold  tracking-[5px]">
                Prueba la Demo de  <span className="text-primary">14 Dias </span>
                para gestionar Todas las ordenes de trabajo desde un solo lugar.
                Asigna tareas en segundos y lleva el control de tus técnicos en tiempo real.
              </h1>
            </div>
          {/** seccion Formulario Registro Demo */}
          <section 
              className=" flex flex-col md:flex-row items-center justify-center p-6 gap-4  mx-2  "
          >
            <div className="bg-blue-400 p-8 rounded-xl shadow-2xl w-full max-w-md ">
                {/* Título del formulario de Inicio sesion Demo */}
                <h2 className="lg:text-3xl text-center uppercase font-bold tracking-[5px] mb-4">
                  Iniciar<span className="text-primary">Demo</span>
                </h2>
              {/* Formulario de Inicio sesion Demo */}  
              <form className="space-y-4"  onSubmit={handleSubmit}>
                {/* Campo de Email */}
                <div className="relative ">
                  <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-3
                  "/>
                  <input
                    type="text"
                    placeholder="Email"
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                    className="py-2 pl-10 w-full bg-amber-50  outline-none rounded-lg"
                  />
                </div>
                  {/** Campo contraseña */}
                  {/*  Icono para mostrar/ocultar la contraseña */}
                <div className="relative">
                  <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-3 text-black
                  "/>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Contraseña"
                    autoComplete="new-password"
                    onChange={(e) => setPassword(e.target.value)}
                    className="py-3 pl-10 pr-4 bg-amber-50 w-full outline-none rounded-lg"
                  />
                  {
                    showPassword ? (
                      <RiEyeOffLine
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute top-1/2 -translate-y-1/2 right-3 hover:cursor-pointer text-black"
                      />
                    ):(
                      <RiEyeLine
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute top-1/2 -translate-y-1/2 right-3 hover:cursor-pointer text-black"
                      />    
                    )      
                  } 
                </div>
                  {/** Boton para Iniciar Demo*/}
                <div>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white font-bold uppercase text-sm w-full py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    { loading ? "cargando..." : "Iniciar Demo"}
                  </button>
                </div>       
              </form>
              <span className="flex items-center justify-center gap-2 mt-4">
                ¿No tienes una cuenta Demo?{" "}
                <Link
                  to="/demo"
                  className="font-bold hover:text-gray-100 transition-colors"
                >
                  Regístrate
                </Link>
              </span>
            </div>
              {/* Imagen lateral del formulario de Inicio Demo */}
            <div className="block text-center bg-amber-200">
                <img
                  src="https://img.freepik.com/vector-premium/gerentes-supervisores-personal-oficina-sala-reuniones-personajes-dibujos-animados-3d_94753-877.jpg"
                  alt="Imagen de registro"
                  className="rounded-lg   object-cover "
                />
            </div>    
          </section>
          <Footer/>
        </div>    
    </>
  );
}




/* como se debe usar para la peticion con los hook y helper */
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

//       <button type="submit" disabled={loading}> 
// {loading ? "Cargando..." : "Iniciar sesión"}</button>
//     </form>
//   );
// }