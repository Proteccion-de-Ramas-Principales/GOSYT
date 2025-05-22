import './FormRegister.css'
import { FcCamera,  FcBusinessman, FcGoodDecision } from "react-icons/fc";
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function FormUser() {

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [edad, setEdad] = useState(0);
  const [email, setEmail] = useState("");
  const [confirEmail, setConfirmEmail] = useState(null);
  const [image, setImage] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  
  const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('apellido', apellido);
    formData.append('edad', edad);
    formData.append('email', email);
    formData.append('image', image);
    formData.append('password', password);
    formData.append('confirmPassword', confirmPassword);
    formData.append('confirmEmail', confirEmail);
  
  const handleSubmit =  async (e) => {
    e.preventDefault();

    

    const res = await fetch('http://localhost:4000/usuario/create', {
      method:"POST",
      body: formData
    });
    if(res.ok){
      const data = await res.json();
      Swal.fire({
        title: " <h1>Registro Exitoso!!</h1>",
            html: "Hola <strong>"+nombre+"</strong> te has registrado con exito!!",
            icon: "success",
            timer : 4000
      })
      console.log(data);
    } else{
        if(password !== confirmPassword || email !== confirEmail){
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Contraseñas o Email no coinciden",
            timer: 4000
          })
        } else if(res.status === 400){
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "No se logro registrar",
          //footer: JSON.parse(JSON.stringify(err)).message==="Network Error" ? "intenta mas tarde" : JSON.parse(JSON.stringify(err)).message
        })}
      }
    }

    
    
    
    return (
    <>
      <form  onSubmit={handleSubmit} className="container-form">
        <h1>Registro</h1>
        <div className='form'>
            <div className="input-container">
              <FcBusinessman  className='input-icon' />
              <input 
              onChange={(e) => {
                setNombre(e.target.value)}}
              type="text"  className='icon-input' placeholder='Nombre' name='nombre' autoComplete='new-name'/>
            </div>
            <div className="input-container">
              <FcBusinessman className='input-icon'/>
              <input
              onChange={(e) => {
                setApellido(e.target.value)}}
              type="text" className='icon-input' placeholder='Apellido' name='apellido' autoComplete='new-apellido'/>
            </div>
            <div className="input-container">
              <FcGoodDecision className='input-icon' />
              <input 
              onChange={(e) => {setEdad(e.target.value)}}
              type="number" className='icon-input'  placeholder='Edad' name='edad'/>
            </div>
            <div className="input-container">
              <FcCamera className='input-icon' />
              <input 
              onChange={(e) => {setImage(e.target.files[0])}}
              type="file" className='icon-input'  placeholder='Edad' name='image'/>
            </div>
            <div className="input-container">
              <input 
              onChange={(e) => {setEmail(e.target.value)}}
              type="email" className='icon-input'  placeholder='Email' name='email' autoComplete='new-email'/>
            </div>
            <div className="input-container">
              <input 
              onChange={(e) => {setConfirmEmail(e.target.value)}}
              type="email" className='icon-input'  placeholder='Confirm Email' name='email' autoComplete='new-email'/>
            </div>
            <div className="input-container">
              <input 
              onChange={(e) => {setPassword(e.target.value)}}
              type="password" className='icon-input'  placeholder='Password' name='password' autoComplete='new-password'/>
            </div>
            <div className="input-container">
              <input 
              onChange={(e) => {setConfirmPassword(e.target.value)}}
              type="password" className='icon-input'  placeholder='Confirm Password' name='confirmPassword' autoComplete='new-confirmpassword'/>
            </div>
            <div className="btn-container"> 
                <button className='btn-play' type='submit'>Sing Up</button>
                <NavLink to="/login"> <button className='btn-play' type='submit'>Login</button></NavLink>
                
           </div>      
        </div>
      </form>
    </>
  )
}
