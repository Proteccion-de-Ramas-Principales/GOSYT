import React, { useState } from 'react';
import { RiEdit2Line } from 'react-icons/ri';
import { useAuth } from '../../contexts/AuthContexts';
import { useAuthApi } from '../../hooks/UseAuthApi';
import { Navigate } from 'react-router-dom';
import CodigoPaisNumero from '../../utils/CodigoPais';

export default function Perfil() {
  const {user} = useAuth();
  const {actualizarPerfil} = useAuthApi();
  const [nombre, setNombre] = useState(user ? user.nombre : '');
  const [apellido, setApellido] = useState(user ? user.apellido : '');
  const [cargo, setCargo ] = useState(user ? user.cargo : '');
  const [codigoPais, setCodigoPais] = useState("+57")
  const [telefono, setTelefono] = useState(user? user.telefono : '');
  const [emailNormalizado, setEmailNormalizado] = useState(user ? user.emailNormalizado : '');
  const [password, setPassword] = useState("");
  const id = user ? user._id : null;

const numeroTelefonoCompleto = `${codigoPais} ${telefono}`.trim();

 const handleSubmit = async (e) => {
  e.preventDefault();
  console.log("me distes click");
  
  // Aquí puedes manejar el envío del formulario, por ejemplo, llamando a actualizarPerfil con los datos del formulario
  const payload = {
    nombre, 
    apellido, 
    cargo, 
    telefono: numeroTelefonoCompleto, 
    emailNormalizado, 
    
  };
  if(password && password.trim() != ""){
    payload.password = password;
  }
  
  console.log("datos actalizar", payload)
    
  try {
    console.log("actualizando perfil");
     const response =  await actualizarPerfil(id, payload, {
      success: 'Perfil actualizado con exito',
      errorTitle: 'Error al actualizar el perfil',
    })
    if(response.ok){
      Navigate('/dashboardemo', {replace: true});
    }
    console.log("Perfil actualizado con exito", response);
  }catch (error) {
    console.error("Error al actualizar el perfil:", error);
  }
  
 }

  return (
    <div className=" p-10 rounded-xl mb-8">


            {/* // Title */}
            <h1 className="text-xl text-[#708090] font-bold">
              Perfil
            </h1>

            <hr className="my-8 border-gray-800/30" />


            {/* // Formulario para editar el perfil */}
            <form onSubmit={handleSubmit} >

              {/* // Avatar carga de imagen y Descricion de perfil */}
              <div className="flex items-center mb-8">
                <div className="w-1/4">
                  <p className='font-bold'>
                    Avatar
                  </p>
                </div>
                <div className="flex-1">
                  <div className="relative mb-2">
                    <img
                      src="../stiven.jpeg" 
                      alt='stiven'
                      className="w-28 h-28 object-cover rounded-lg"
                    />
                    <label
                      htmlFor="avatar"
                      className="absolute bg-secondary-100 p-2 rounded-full hover:cursor-pointer -top-2 left-24"
                    >
                      <RiEdit2Line />
                    </label>
                    <input type="file" id="avatar" className="hidden" />
                  </div>
                  <p className="text-gray-500 text-sm">
                      file types: png, jpg, jpeg.
                  </p>
                </div>

                {/* Datos existentes */}
                <div className=" bg-gray-400 w-1/2  flex flex-col gap-1 p-4 rounded-lg">
                  <div className="flex gap-2">
                    <span className="font-bold">
                      Nombres:
                    </span>
                    <p className="uppercase">
                      {user? user.nombre : 'No disponible'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold">
                      Apellidos:
                    </span>
                    <p className="uppercase">
                      {user? user.apellido : 'No disponible'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold">
                      Cargo:
                    </span>
                    <p className="uppercase">
                      {user? user.cargo : 'No disponible'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold">
                      Correo electronico:
                    </span>
                    <p className="uppercase">
                      {user? user.emailNormalizado : 'No disponible'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold">
                      Telefono:
                    </span>
                    <p className="uppercase">
                      {user? user.telefono : 'No disponible'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Nombre completo */}
              <div className="flex flex-col gap-y-2 md:flex-row md:items-center mb-8">
                <div className="w-full md:w-1/4">
                  <p className='font-bold'>
                    Nombre completo <span className="text-red-500">*</span>
                  </p>
                </div>
                <div className="flex-1 flex items-center gap-4">
                  <div className="w-full">
                    <input
                      type="text"
                      className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                      placeholder="Nombre(s)"
                      name='nombre'
                      onChange={(e) => setNombre(e.target.value)}
                    />
                  </div>
                  <div className="w-full">
                    <input
                      type="text"
                      className="w-full py-2 px-4 outline-none rounded-lg  bg-amber-50"
                      placeholder="Apellido(s)"
                      name='apellido'
                      onChange={(e) => setApellido(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Cargo dentro de la empresa */}
              <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                  <p className='font-bold'>
                    Cargo dentro de la empresa
                    <span className="text-red-500">
                      *
                    </span>
                  </p>
                </div>
                <div className="flex-1">
                  <select 
                    className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50 appearance-none"
                    name='cargo'
                    onChange={(e) => setCargo(e.target.value)}
                  >
                    <option value="jefe">
                      Jefe
                    </option>
                    <option value="tecnico">
                      Tecnico
                    </option>
                  </select>
                </div>
              </div>

              {/* Numero de contacto */}
              <div className="flex flex-col md:flex-row md:items-center gap-y-2 mb-8">
                <div className="w-full md:w-1/4">
                  <p className='font-bold'>
                    Número de contacto
                    <span className="text-red-500">
                      *
                    </span>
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
                    {
                      CodigoPaisNumero.map((p) =>(
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))
                    }
                  </select>
                  <input
                    type="number"
                    className="w-full py-2 px-4 outline-none rounded-lg bg-amber-50"
                    placeholder="Numero de contacto"
                    name='telefono'
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>
              </div>

              {/* Correo electronico */}
              <div className='flex flex-col md:flex-row md:items-center gap-y-2 mb-8'>
                <div className='w-full md:w-1/4'>
                  <p className='font-bold'>
                    Cambiar Correo electronico
                  </p>
                </div>
                <div className='flex-1'>
                  <input 
                    type="email" 
                    className='w-full py-2 px-4 outline-none rounded-lg bg-amber-50'
                    placeholder='Correo electronico'
                    name='emailNormalizado'
                    autoComplete="email"
                    onChange={(e) => setEmailNormalizado(e.target.value)}
                  />
                </div>
              </div>

              {/* contraseña */}
              <div className='flex flex-col md:flex-row md:items-center gap-y-2 mb-8'>
                <div className='w-full md:w-1/4'>
                  <p className='font-bold'>
                    Cambiar contraseña
                  </p>
                </div>
                <div className='flex-1'>
                  <input 
                    type="password" 
                    className='w-full py-2 px-4 outline-none rounded-lg bg-amber-50'
                    placeholder='Cambiar contraseña'
                    name="password"
                    autoComplete = "current-password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

                <hr className="my-8 border-gray-500/30" />

               {/* Boton Guardar enviar cambios */}
              <div className="flex justify-end">
                <button
                  className="bg-primary/80 text-black py-2 px-4 rounded-lg hover:bg-primary transition-colors"
                  type='submit'
                >
                  Guardar
                </button>
              </div>
            </form>


          </div>
  )
}

