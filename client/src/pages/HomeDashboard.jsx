import React from 'react'
import { useAuth } from '../contexts/AuthContexts'

export default function HomeDashboard() {
    const {user} = useAuth();
  return (
    <>
        <div className=' m-auto text-center '>
            <h1 className='text-center font-bold text-2xl'>
                Bienvenido {user.nombre}
            </h1>
            <p>
                Eres supervisor de obras con cargo {user.cargo}. 
            </p>
    
        </div>
    </>
    
)}
