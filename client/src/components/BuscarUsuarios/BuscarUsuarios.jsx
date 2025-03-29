
import { useState, useTransition} from "react";
import { FilterCard} from "../WeatherCard/FilterCard.jsx";
import { Header } from "../Header/Header.jsx";
import Swal from "sweetalert2";
import './buscarUsuarios.css'



const fetchData = async () => {
    try {
        const BASE_URL = "http://localhost:4000/usuario";
        const response = await fetch(BASE_URL);

        if(!response.ok){
            throw new Error("Error fetching data");
        }
        const data = await response.json();

        return Array.isArray(data) ? data:[];
    }catch(error){
        console.log(error);
        return [];// Array vacio en caso de
    }
}


const fetchDataFilter = async (nombre) =>{
    try{ 
        const BASE_URL ="http://localhost:4000/usuario/filter";
        const response = await fetch(`${BASE_URL}/${nombre}`);
    
        if(!response.ok){
            const errorResponse = await response.json();
            throw new Error(errorResponse.message || "Usuario no encontrado");
        }
        const data = await response.json();
        
        return Array.isArray(data) ? data:[];
    }catch(error){
        console.log(error);
        return [];
    }   
};


export const BuscarUsuarios = () => {  
    const [nombre, setNombre] = useState("");  
    const [isPending, startTransition] = useTransition();  
    const [filter, setFilter] = useState([]);  
    const [fetchError, setFetchError] = useState(null); // Agregamos estado para manejar errores  
    // const [inputError, setInputError] = useState(null); // Agregamos estado para manejar errores de input


    const handleSubmitGetUsuarios = () => {
        startTransition(() => {
            fetchData().then(data => {
                if (data.error) {
                    setFetchError(data.error); // Maneja el error
                    setFilter([]); // Limpia los datos
                } else {
                    setFilter(data);
                    setFetchError(null); // Limpia errores
                }
            });
        })

    }

    const handleSubmitFilter = () => {  

        if (!nombre.trim()) {  
            // console.log("El campo no puede estar vacio");
            // setInputError("El campo no puede estar vacio");  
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
                // console.log("El campo debe tener al menos 3 caracteres");
                // setInputError("El campo debe tener al menos 3 caracteres");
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
            fetchDataFilter(nombre).then(data => {  
                if (data.length === 0) {
                    Swal.fire({
                        icon: "error",
                        title: "Oops...",
                        text: `No se encontro el usuario ${nombre}`,
                        timer : 4000
                    }).then(()=>{
                        setFilter([]);
                    });  
                    // setFetchError(data.error.message || data.error); // Maneja el error  
                    // setFilter([]); // Limpia los datos  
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
    }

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
                    <button onClick={handleSubmitFilter}>Buscar</button>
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
                    <FilterCard key={filters._id} filter={filters} onDelete={handleDelete} handleSubmitGetUsario={handleSubmitGetUsuarios} /> 
                ))
            ) : (
                <h1>No hay usuarios</h1>
            )}
            </div>
        </>    
       
    );
};



