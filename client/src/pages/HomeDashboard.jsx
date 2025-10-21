import React from 'react'
import { useAuth } from '../contexts/AuthContexts'

export default function HomeDashboard() {
    const {user} = useAuth();
  return (
    <>
        <div className='bg-gray-500 m-auto text-center h-screen '>
            <h1 className='text-center text-gray-50 font-bold text-2xl uppercase'>
                Bienvenido {user.nombre}
            </h1>
            <p className='text-gray-200'>
                Tienes el cargo de  {user.cargo}. 
            </p>
    
        </div>
    </>
    
)}
