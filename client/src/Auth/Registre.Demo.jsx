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
  const [form, setForm] = useState({
    nombreUno: "",
    nombreDos: "",
    apellidoUno: "",
    apellidoDos: "",
    cargo: "tecnico",
    avatar: null,
    telefono: "",
    codigoPais:"+57",
    emailNormalizado:"",
    confirmEmail: "",
    password: "",
    confirmPassword: "",
  });

  // //Manjeo de inputs generico
  // const handleChange = (e) => {
  //   const {name, value} = e.target;
  //   setForm((f) =>({
  //     ...f,
  //     [name]: value,
  //   }))
  // }

   // manejo de archivo avatar
    const handleFileChange = (e) => {
      const file = e.target.files?.[0] ?? ""; 
      setForm((f) => ({
        ...f,
        avatar: file,
      }));
    }


    // construccion de form-Data
    const construirFormData = () => {
      const fd = new FormData();
      //construccion de formData
      fd.append("nombreUno", form.nombreUno);
      if(form.nombreDos) fd.append("nombreDos", form.nombreDos)
      fd.append("apellidoUno", form.apellidoUno);
      if(form.apellidoDos) fd.append("apellidoDos", form.apellidoDos);   
      fd.append("cargo", form.cargo);  
      fd.append("codigoPais", form.codigoPais);
      fd.append("telefono", form.telefono);  
      fd.append("emailNormalizado", form.emailNormalizado);  
      fd.append("confirmEmail", form.confirmEmail);  
      fd.append("password", form.password);  
      fd.append("confirmPassword", form.confirmPassword); 

      if(form.avatar){
        fd.append("avatarUrl", form.avatar);
      }

      return fd;
    }


  // enviando datos al backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("me distes clik")

    const dataToSend = construirFormData();
    try {
        const data = await registrar (
        dataToSend,
        {
          success: ` ${form.nombreUno} Te registrastes con exito disfruta del demo de Gosyt`,
          errorTitle : "Error en el Resgistro"

        });

        console.log("Respuesta de registrar:", data);
        if(data?.token || data?.message){
          console.log("entrando en limpiesa")
          clean();
        }else{
          console.log("registro faliido o repsuesta inesperada", data)
        }

        
    } catch (err) {
      console.log("Error al registrar", err)
    }
  };

  // limpieza de campos
  const clean = () => {
    setForm({
      nombreUno: "",
      nombreDos: "",
      apellidoUno: "",
      apellidoDos: "",
      cargo: "tecnico",
      avatar: null,
      telefono: "",
      codigoPais:"+57",
      emailNormalizado:"",
      confirmEmail: "",
      password: "",
      confirmPassword: "",
    })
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
              <label htmlFor="nombreUno" className="sr-only">Primer Nombre</label>
              <input
                id="nombreUno"
                type="text"
                placeholder="Primer Nombre"
                value={form.nombreUno}
                onChange={(e) => setForm({...form, nombreUno: e.target.value})}
                name="nombreUno"
                required="true"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="nombreDos" className="sr-only">Segundo Nombre</label>
              <input
                id="nombreDos"
                type="text"
                placeholder="Segundo Nombre"
                value={form.nombreDos}
                onChange={(e) => setForm({...form, nombreDos: e.target.value})}
                name="nombreDos"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Apellidos */}
            <div className="relative mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="apellidoUno" className="sr-only">Primer Apellido</label>
              <input
                id="apellidoUno"
                type="text"
                placeholder="Primer Apellido"
                value={form.apellidoUno}
                onChange={(e) => setForm({...form, apellidoUno:  e.target.value})}
                name="apellidoUno"
                required="true"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="apellidoDos" className="sr-only">Segundo Apellido</label>
              <input
                id="apellidoDos"
                type="text"
                value={form.apellidoDos}
                placeholder="Segundo Apellido"
                onChange={(e) => setForm({...form, apellidoDos: e.target.value})}
                name="apellidoDos"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Cargo Jefe/Tecnico */}
            <div className="relative mb-4">
              <RiArchive2Fill className=" absolute top-1/2 -translate-y-1/2 left-2 text-black"/>
              <select 
                name="cargo" 
                id="cargo"
                value={form.cargo}
                onChange={(e) => setForm({...form, cargo: e.target.value})} 
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              >
                <option value="tecnico">Tecnico</option>
                <option value="jefe">Jefe</option>
              </select>
            </div>
            {/* Solicitud de Avatar*/}
            <div className="relative mb-4">
              <label htmlFor="avatar" className="font-bold">Avatar</label>
              <RiImageCircleLine className=" absolute top-[50px] -translate-y-1/2 left-2 text-black
              "/>
              <input
                id="avatar"
                type="file"
                placeholder="Avatar"
                
                onChange={handleFileChange}
                name="avatarUrl"
                className=" py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Numero Telefono */}
            <div className="relative mb-4">
              <RiAccountPinCircleLine className=" absolute top-12 -translate-y-1/2 left-2 text-black
              "/>
              <select 
                aria-label="Codigo Pais"
                name="codigoPais"
                value={form.codigoPais}
                onChange={(e) => setForm({...form, codigoPais:  e.target.value})}
                className="bg-transparent border-none text-sm focus:outline-none font-bold mb-1"
              >
                {
                  CodigoPaisNumero.map((p) =>(
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))
                }
              </select>
              <label htmlFor="telefono" className="sr-only">telefono</label>
              <input
                id="telefono"
                type="tel"
                placeholder="Numero contacto"
                value={form.telefono}
                inputMode="tel"
                onChange={(e) => setForm({...form, telefono: e.target.value})}
                name="numeroTelefono"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Email */}
            <div className="relative mb-4">
              <div>
              </div>
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="email" className="sr-only">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Email"
                autoComplete="email"
                value={form.emailNormalizado}
                onChange={(e) => setForm({...form, emailNormalizado: e.target.value})}
                name="emailNormalizado"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de confirmar Email */}
            <div className="relative mb-4">
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="confirmEmail" className="sr-only">Confirmar email:</label>
              <input
                id="confirmEmail"
                type="text"
                placeholder="Confirmar_Email"
                value={form.confirmEmail}
                autoComplete="email"
                onChange={(e) => setForm({...form, confirmEmail: e.target.value})}
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Password */}
            <div className="relative mb-4">
              <RiLockLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="password" className="sr-only">contraseña:</label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={form.password}
                autoComplete="new-password"
                onChange={(e) => setForm({...form, password: e.target.value})}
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
              <label htmlFor="confirmPassword" className="sr-only">confirmar Contarseña:</label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Confirmar_Contraseña"
                value={form.confirmPassword}
                autoComplete="current-password"
                onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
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

