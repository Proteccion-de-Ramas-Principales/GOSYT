import './FormRegister.css'
import { Header } from "../Header/Header"
import { FcBusinessman} from "react-icons/fc";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Swal from 'sweetalert2';

export default function FormLogin() {

  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  
  const handleSubmit =  async (e) => {
    e.preventDefault();
    console.log({nombre, password});

    const res = await fetch('http://localhost:4000/usuario/login', {
      method:"POST",
      headers:{
        'content-type': 'application/json'
      },
      body: JSON.stringify({nombre, password})
    });
    const data = await res.json();
    console.log(data);
    if(res.ok){
      localStorage.setItem('token', data.token);
      Swal.fire({
        title: " <h1>login!!</h1>",
            html: "Hola <strong>"+nombre+"</strong> ingresas con exito!!",
            icon: "success",
            timer : 4000
      }).then(()=>{
        console.log("localStorage", localStorage.getItem('token'));
        navigate('/perfil');
      })
      console.log(data);
    } else{
        if(res.status === 404){
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Usuario o contraseña incorrectos",
          //footer: JSON.parse(JSON.stringify(err)).message==="Network Error" ? "intenta mas tarde" : JSON.parse(JSON.stringify(err)).message
        })}
      }
    }

    
    
    
    return (
    <>
       <Header title="Login"/>
      <form  onSubmit={handleSubmit} className="container-form">
        <h1>Login</h1>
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
                setPassword(e.target.value)}}
              type="password" className='icon-input' placeholder='Password' name='password' autoComplete='new-password'/>
            </div>
                <button className='btn-play' type='submit'>Login</button>
        </div>
      </form>
    </>
  )
}