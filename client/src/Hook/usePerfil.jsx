import { useEffect, useState } from "react";
import { getPerfil } from "../service/api";


const usePerfil = () => {
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(()=> {
        const token = localStorage.getItem('token');
        if (!token){
            setError('No hay token disponible');
            setLoading(false);
            return;
        }

        getPerfil(token)
        .then(data =>{
            setPerfil(data)
            setLoading(false);
        }) .catch(err => {
            setError(err.message);
            setLoading(false);  
        });
    },[]);

    return {perfil, loading, error};

};

export default usePerfil;
// This custom hook fetches the user profile from the server using the token stored in local storage.