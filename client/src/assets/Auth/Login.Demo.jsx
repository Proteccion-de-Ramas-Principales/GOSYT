import React from 'react'
import { useState } from "react";
import {
  RiMailLine,
  RiLockLine,
  RiEyeOffLine,
  RiEyeLine,
  
} from "react-icons/ri";
import { Link } from "react-router-dom";

export default function RegistreDemo() {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
    {/** seccion Titulo principal Demo */}
      <section>
        <div className=" bg-blue-400 text-white p-6 rounded-lg shadow-md mt-10 mb-10 w-auto text-center max-[1000px]:text-sm">
          <h1 className="text-2xl font-bold mb-2 tracking-[5px]">
            Prueba la Demo de  <span className="text-primary">14 Dias </span>
            para gestionar Todas las ordenes de trabajo desde un solo lugar.
            Asigna tareas en segundos y lleva el control de tus técnicos en tiempo real.
          </h1>
        </div>
      </section>
      {/** seccion Formulario Registro Demo */}
      <section 
          className=" flex items-center justify-center  p-6 rounded-lg shadow-md mt-10 mb-10 w-auto gap-20 max-[1000px]:flex-col max-[1000px]     :flex-reverse"
      >
        <div className="bg-blue-400 p-8 rounded-xl shadow-2xl w-auto ">
            {/* Título del formulario de Inicio sesion Demo */}
            <h2 className="text-3xl text-center uppercase font-bold tracking-[5px] mb-8">
              Iniciar<span className="text-primary">Demo</span>
            </h2>
          {/* Formulario de Inicio sesion Demo */}  
          <form className="mb-8">
            {/* Campo de nombre */}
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
              {/** Campo contraseña */}
              {/*  Icono para mostrar/ocultar la contraseña */}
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
              {/** Boton para Iniciar Demo*/}
            <div>
              <button
                type="submit"
                className="bg-blue-600 text-white font-bold uppercase text-sm w-full py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Iniciar Demo
              </button>
            </div>       
          </form>
          <span className="flex items-center justify-center gap-2">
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
