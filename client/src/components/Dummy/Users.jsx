
import"./Productos.css"
import UseCard from '../UserCard/UseCard';
import { useState, useEffect, useCallback, } from 'react';

export const Users = ( ) => {
  
  
  const [count, setCount] = useState(1);
  const [user, setUser] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true); // Estado para manejar la carga de datos

  useEffect(()=>{

    const abortController = new AbortController();
    const fetchUsers = async () => {
      setLoading(true); // Iniciar la carga
      setError(null); // Limpiar errores previos

      try {
        const response = await fetch('https://dummyjson.com/users/' + count, {
          signal: abortController.signal, // Pasar la señal de abortar
        });
        if (!response.ok){
          throw new Error('Failed to fetch data');
        }
        const data = await response.json();
        if(data && data.id){
          setUser(data);
        }else{
          alert('No se encontraron usuarios');
        }
      }catch (error) {
        if (error.name === 'AbortError'){
          console.error('Error al obtener los usuarios:', error);
          setError('Error al obtener los usuarios');
        }
      } finally {
        setLoading(false); // Finalizar la carga
      }

    };
    fetchUsers();

    // limpieza: cancelar la solicitud si el componente se desmonta
    return () => abortController.abort();
  }, [count]);
    
  
  const handleSiguiente = (e) =>{
    e.preventDefault();
    setCount( count + 1)

  };

  const handleAnterior = useCallback((event) =>{
    event.preventDefault();
    if (count > 1 ){
      setCount( count - 1)
    } else{
      alert('No se encontraron mas usuarios')
    }
  },[count])

  return (

      <>
        <div className='container-card'>
          {loading ? (
            <p>Cargando...</p>
          ) : error ? (
            <p>{error}</p>
          ) : (
            <UseCard key={user.id} contenido={user} />
          )}
          <div className='container-button-user'>
            <button type='button' onClick={handleSiguiente}>Siguiente</button>
            <button type='button' onClick={handleAnterior}>Anterior</button>
          </div>
        </div>
      </>              
  );
}

