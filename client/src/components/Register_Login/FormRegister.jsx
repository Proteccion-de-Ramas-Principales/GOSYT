import './FormRegister.css'
import { FcCamera,  FcBusinessman, FcGoodDecision } from "react-icons/fc";
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function FormUser() {
 

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [edad, setEdad] = useState(0);
  const [rol, setRol] = useState("");
  const [email, setEmail] = useState("");
  const [confirEmail, setConfirmEmail] = useState(null);
  const [image, setImage] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // funcion para manejar el submit del formulario
  // y enviar los datos al servidor
  const handleSubmit =  async (e) => {
     console.log('entrando al componente FormRegister');
    e.preventDefault();
    
    // validaciones para el formulario
    if(password !== confirmPassword || email !== confirEmail){
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Contraseñas o Email no coinciden",
        timer: 4000
      });
      return;
    }

    // crear un objeto FormData para enviar los datos del formulario
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('apellido', apellido);
    formData.append('edad', String(edad));
    formData.append('rol', rol);
    formData.append('email', email);
    if (image) formData.append('image', image);
    formData.append('password', password);
    formData.append('confirmPassword', confirmPassword);
    formData.append('confirmEmail', confirEmail);
    console.log('Datos del formulario:', formData);

    // enviar los datos al servidor
    // y manejar la respuesta
    
    try {
      const response = await fetch('http://localhost:4000/usuario/register',{
        method: 'POST',
       
        body: formData,
        // headers: {
        //   'Content-Type': 'application/json',
        // },
        // body: JSON.stringify({nombre, apellido, edad, rol, email, confirmEmail: confirEmail, password, confirmPassword}),
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        Swal.fire({
          title: " <h1>Registro Exitoso!!</h1>",
              html: "Hola <strong>"+nombre+"</strong> te has registrado con exito!!",
              icon: "success",
              timer : 4000
        })
        console.log(data);
      }else {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "No se logro registrar, intenta más tarde",
          timer: 4000
        });
      }

    }catch {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Ocurrio un error, intenta más tarde",
        timer: 4000   
      });
    }


  }
    
    return (
    <>
      <form  onSubmit={handleSubmit} className="bg-black p-5 rounded-lg shadow-md ">
        <h1 className='text-3xl text-green-600'>Registro</h1>
       
        <div className='flex flex-col bg-amber-300 p-5'>
            {/* Nombre*/}
            <div className="bg-white w-full rounded-md shadow-md">
              <FcBusinessman  className='absolute ' />
              <input 
                onChange={(e) => {setNombre(e.target.value)}}
                type="text"  
                className='w-full p-2 border border-gray-300 rounded-md ' 
                placeholder='Nombre' 
                name='nombre' 
                autoComplete='new-name'
                required
              />
            </div>
            {/* Apellido*/}
            <div className="input-container">
              <FcBusinessman className='input-icon'/>
              <input
                onChange={(e) => {setApellido(e.target.value)}}
                type="text" 
                className='icon-input' 
                placeholder='Apellido' 
                name='apellido' 
                autoComplete='new-apellido'
                required
              />
            </div>
            {/* Edad*/}
            <div className="input-container">
              <FcGoodDecision className='input-icon' />
              <input 
                onChange={(e) => {setEdad(e.target.value)}}
                type="number" 
                className='icon-input'  
                placeholder='Edad' 
                name='edad'
                required
              />
            </div>
            {/* Image*/}
            <div className="input-container">
              <FcCamera className='input-icon' />
              <input 
                onChange={(e) => {setImage(e.target.files[0])}}
                type="file" 
                className='icon-input'  
                placeholder='Image' 
                name='image'
                accept='image/*'
              />
            </div>
            <div className="input-container">
              
              <input 
                onChange={(e) => {setRol(e.target.value)}}
                type="text" 
                className='icon-input'  
                placeholder='escriba jefe o empleado' 
                name='rol'
              />
            </div>
            {/* Email*/}
            <div className="input-container">
              <input 
                onChange={(e) => {setEmail(e.target.value)}}
                type="email" 
                className='icon-input' 
                placeholder='Email' 
                name='email' 
                autoComplete='new-email'
                required
              />
            </div>
            {/* Confirm Email*/}
            <div className="input-container">
              <input 
                onChange={(e) => {setConfirmEmail(e.target.value)}}
                type="email" 
                className='icon-input'  
                placeholder='Confirm Email' 
                name='confirmEmail' 
                autoComplete='new-email'
                required
              />
            </div>
            {/* Password*/}
            <div className="input-container">
              <input 
                onChange={(e) => {setPassword(e.target.value)}}
                type="password" 
                className='icon-input'  
                placeholder='Password' 
                name='password' 
                autoComplete='new-password'
                required
              />
            </div>
            {/* Confirm Password*/}
            <div className="input-container">
              <input 
                onChange={(e) => {setConfirmPassword(e.target.value)}}
                type="password" 
                className='icon-input'  
                placeholder='Confirm Password' 
                name='confirmPassword' 
                autoComplete='new-confirmpassword' 
                required
              />
            </div>
            <div className="btn-container"> 
                <button className='btn-play' type='submit'>Sing Up</button>
                <NavLink to="/login"> <button className='btn-play' type='button'>Login</button></NavLink>    
            </div>      
        </div>
      </form>
    </>
  )
}
