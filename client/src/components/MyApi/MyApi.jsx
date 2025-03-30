import './MyApi.css'
import { useState } from "react";
import { Header } from "../Header/Header"
import FormUser from "../Register_Login/FormRegister";
import { FcAcceptDatabase } from "react-icons/fc";

export default function MyApi() {
    const [estado, setEstado] = useState(false);

    const handleEstado = ()=>{
        setEstado(!estado);
    }

  return (
    <>
        <Header title="My Api"/>
        <section className="container-api">
                <div className="text-api">
                    <h1>API RESTFUL</h1>
                </div>
                <div className='play'>
                    <span> Juega con las Peticiones  de usuarios del Frot-end y respuestas de servidor Back-end.  y comprueba una Api Restful De Usuarios.</span> 
                    <button onClick={handleEstado}>Jugar</button>
                </div>
                
        </section>
        <div className='container-play'>
            { 
                estado ? <FormUser/>  : <div className='container-loading'><FcAcceptDatabase className='loading'/></div>
            }
        </div>
        
            
    </>
  )
}

