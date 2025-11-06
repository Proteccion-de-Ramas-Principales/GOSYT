
import React, { useState } from "react";
import { useAuthApi } from "../hooks/UseAuthApi.js";
import {
  RiUserLine,
  RiMailLine,
  RiLockLine,
  RiEyeOffLine,
  RiEyeLine,
  
} from "react-icons/ri";
import { Link } from "react-router-dom";


export default function RegistreDemo() {

  const [showPassword, setShowPassword] = useState(false);
  const {loading, registrarAdmin} = useAuthApi();
  const [form, setForm] = useState({
    companyName: "",
    firstName: "",
    secondName: "",
    firstLastName: "",
    secondLastName: "",
    email: "",
    password: "",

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
    // const handleFileChange = (e) => {
    //   const file = e.target.files?.[0] ?? ""; 
    //   setForm((f) => ({
    //     ...f,
    //     avatar: file,
    //   }));
    // }


  


  // enviando datos al backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();

      //construccion de formData
      fd.append("companyName",form.companyName);
      fd.append("firstName", form.firstName);
      fd.append("secondName", form.secondName);
      fd.append("firstLastName", form.firstLastName);
      fd.append("secondLastName", form.secondLastName);
      fd.append("email", form.email);
      fd.append("password", form.password);

    console.log("me distes clik", Array.from(fd.entries()));

    try {
        const data = await registrarAdmin (
        fd,
        {
          success: ` ${form.companyName} Te registrastes con exito disfruta del demo de Gosyt`,
          errorTitle : "Error en el Resgistro"

        });

        console.log("Respuesta de registrar:", data);
        if(data?.token || data?.message){
          console.log("entrando en limpiesa");
          clean();
        }else{
          console.log("registro faliido o repuesta inesperada", data);
        };

        
    } catch (err) {
      console.log("Error al registrar", err);
    }
  };

  // limpieza de campos
  const clean = () => {
    setForm({
      companyName: "",
      firstName: "",
      secondName: "",
      firstLastName: "",
      secondLastName: "",
      email: "",
      password: "",
    })
  };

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
              <label htmlFor="companyName" className="sr-only">Nombre de compañia/empresa:</label>
              <input
                id="CompnayName"
                type="text"
                placeholder="Nombre de la compañia/empresa."
                value={form.companyName}
                onChange={(e) => setForm({...form, companyName: e.target.value})}
                name="companyName"
                required={true}
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="firstName" className="sr-only">Primer Nombre:</label>
              <input
                id="firstName"
                type="text"
                placeholder="Primer Nombre."
                value={form.firstName}
                onChange={(e) => setForm({...form, firstName: e.target.value})}
                name="firstName"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="secondName" className="sr-only">Segundo Nombre:</label>
              <input
                id="secondName"
                type="text"
                placeholder="Segundo Nombre."
                value={form.secondName}
                onChange={(e) => setForm({...form, secondName: e.target.value})}
                name="seconName"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="firstLastName" className="sr-only">Primer Apellido:</label>
              <input
                id="firstLastName"
                type="text"
                placeholder="Primer apellido."
                value={form.firstLastName}
                onChange={(e) => setForm({...form, firstLastName: e.target.value})}
                name="firstLastName"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            <div className="relative  mb-4">
              <RiUserLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="secondLastName" className="sr-only">Segundo Apellido:</label>
              <input
                id="secondLastName"
                type="text"
                placeholder="Segundo Apellido."
                value={form.secondLastName}
                onChange={(e) => setForm({...form, secondLastName: e.target.value})}
                name="secondLastName"
                className="py-3 pl-8 pr-4 bg-amber-50 w-full outline-none rounded-lg"
              />
            </div>
            {/* Solicitud de Email */}
            <div className="relative mb-4">
              <div>
              </div>
              <RiMailLine className=" absolute top-1/2 -translate-y-1/2 left-2 text-black
              "/>
              <label htmlFor="email" className="sr-only">Correo Electronico</label>
              <input
                id="email"
                type="email"
                placeholder="ejemplo@dominio.com"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                name="email"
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

