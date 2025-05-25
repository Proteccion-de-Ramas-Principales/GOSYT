import './FormRegister.css'
import { Header } from "../Header/Header"
import { FcBusinessman} from "react-icons/fc";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Swal from 'sweetalert2';

export default function FormLogin() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  
  const handleSubmit =  async (e) => {
    e.preventDefault();

      try {
        const response  = await fetch('http://localhost:4000/usuario/login', {
          method: 'POST',
          headers:{
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({email, password}),
        });

        const data = await response.json();

        if(response.ok){
          localStorage.setItem('token', data.token);
          Swal.fire({
            title: " <h1>login!!</h1>",
                html: "ingresas con exito!!",
                icon: "success",
                timer : 4000
          }).then(()=>{
            console.log("localStorage", localStorage.getItem('token'));
            navigate('/perfil');
          });
        } else {
          if (response.status === 404){
            Swal.fire({
              icon: "error",
              title: "Oops...",
              text: "Email o contraseña incorrectos",
            });
          } 
        }

      }catch (err) {
        // manejo de errores de red
        console.log("Error de red:", err);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Error de red, intenta más tarde",
        });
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
                onChange={(e) => {setEmail(e.target.value)}}
                className='icon-input' 
                type="text"  
                placeholder='Email' 
                name='email' 
                autoComplete='new-email'
                required
              />
            </div>
            <div className="input-container">
              <FcBusinessman className='input-icon'/>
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
                <button className='btn-play' type='submit'>Login</button>
        </div>
      </form>
    </>
  )
}