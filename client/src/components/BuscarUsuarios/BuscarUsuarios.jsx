
import { useState, useTransition} from "react";
import { FilterCard} from "../WeatherCard/FilterCard.jsx";
import { Header } from "../Header/Header.jsx";
import Swal from "sweetalert2";
import './buscarUsuarios.css'
import { getUseFilter, getUsuarios } from "../../service/api.jsx";

export const BuscarUsuarios = () => {  
    const [nombre, setNombre] = useState("");  
    const [isPending, startTransition] = useTransition();  
    const [filter, setFilter] = useState([]);  
    const [fetchError, setFetchError] = useState(null); // Agregamos estado para manejar errores  



    const handleSubmitGetUsuarios = () => {
        startTransition(() => {
            getUsuarios().then(data => {
                if (data.error) {
                    setFetchError(data.error); // Maneja el error
                    setFilter([]); // Limpia los datos
                } else {
                    setFilter(data);
                    setFetchError(null); // Limpia errores
                }
            });
        })

    };

    const handleSubmitFilterUser = () => {  

        if (!nombre.trim()) {   
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: `El campo no puede estar vacio`,
                timer : 4000
            }).then(()=>{
                setFilter([]);
            })
            return;
        }
        if(nombre.length < 4){
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: `El campo debe tener al menos 4 caracteres`,
                timer : 4000
            }).then(()=>{
                setFilter([]);
            });
            return
        }
    
        startTransition(() => {  
            getUseFilter(nombre).then(data => {  
                if (data.length === 0) {
                    Swal.fire({
                        icon: "error",
                        title: "Oops...",
                        text: `No se encontro el usuario ${nombre}`,
                        timer : 4000
                    }).then(()=>{
                        setFilter([]);
                    });   
                } else {  
                    setFilter(data);  
                    setFetchError(null); // Limpia errores  
                }  
            }).catch(error => {
                console.log(error);
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: `No se encontro el usuario ${nombre}`,
                    timer : 4000
                }).then(()=>{
                    setFilter([]);
                });
            });
        }); 
    };  

    const handleDelete =(id) => {
        setFilter((prevWeather) => prevWeather.filter(user => user._id !== id));
    };

    return (
        <>
            <Header/>
            <div className="container-buscar">
                <div className="container-buscar-name">
                    <h1>BUSCA TU USUARIO </h1>
                    <label>Nombre de usuario</label>
                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Nombre de usuario registrado"
                    />
                    <button onClick={handleSubmitFilterUser}>Buscar</button>
                </div>
                <div className="container-buscar-name">
                    <h1>BUSCAR TODOS LOS  USUARIOS</h1>
                    <button className="btnall" onClick={handleSubmitGetUsuarios}>Buscar</button>
                </div>
                
            </div>
            

            {isPending && <div>loading....</div>}
            {fetchError && <div>Error: {fetchError} </div>}

            <div className="container-weather">
                {filter.length > 0 ? (
                    filter.map((filters)=>(
                        <FilterCard key={filters._id} filter={filters} onDelete={handleDelete}  /> 
                    ))
                ) : (
                    <h1>No hay usuarios</h1>
                )}
            </div>
        </>    
       
    );
};



