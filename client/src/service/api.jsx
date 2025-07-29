import Swal from 'sweetalert2';

const API_BASE_URL = 'http://localhost:4000/empleado/';


// Función obtener el perfil del usuario
// Esta función hace una petición GET a la API para obtener el perfil del usuario
export const getPerfil = async (token) => {
    return fetch (`${API_BASE_URL}perfil`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    }) 
    .then(response => {
        if (!response.ok){
            throw new Error('Error al obtener el perfil');
        }
        return response.json();
    });
};

// Función para obtener la lista de usuarios
// Esta función hace una petición GET a la API para obtener la lista de usuarios
export const getUsuarios =  async () => {
    return fetch(`${API_BASE_URL}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok){
            throw new Error('Error al obtener la lista de usuarios');
        }
        return response.json();
    })
    .then(data => {
        return Array.isArray(data) ? data : [];
    })
};

// Función para filtrar usuarios por nombre
// Esta función hace una petición GET a la API para filtrar usuarios por nombre
export const getUseFilter = async (nombre) =>{
    try{ 
        const response = await fetch(`${API_BASE_URL}/filter/${nombre}`);
    
        if(!response.ok){
            const errorResponse = await response.json();
            throw new Error(errorResponse.message || "Usuario no encontrado");
        }
        const data = await response.json();
        
        return Array.isArray(data) ? data : [];
    }catch(error){
        console.log(error);
        return [];
    }   

    
};

// funcion para eliminar un usuario
// Esta función hace una petición DELETE a la API para eliminar un usuario
export const handleDelete = async (id, onDelete)=>{
    console.log(id);

    const BASEURL = "http://localhost:4000/usuario/";

    // confirmacion antes de elimnar
    const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"});

    if (result.isConfirmed){
        //Solo despues de confirmar, realizamos la solicitud Delete
        const response = await fetch(`${BASEURL}/${id}`,{
            method:"DELETE"
        });
        if(response.ok){
            Swal.fire({  
            title: "Deleted!",  
            text: "Your file has been deleted.",  
            icon: "success"  
            }); 
        } 
        if(onDelete){
            onDelete(id);
        }
    } else {
        Swal.fire({  
            title: "Cancelado",  
            text: "Cancelado exitosamente",  
            icon: "success"  
        });  
    }   
};

    // Funcion para actualizar el usuario
    // Esta función hace una petición PUT a la API para actualizar el usuario
export const handleUpdate = async (id, formValues, setEditMode, setFormValues) =>{
      console.log( formValues);       // muestra los valores del formulario
    const BASEURL = "http://localhost:4000/usuario/";
    const formData = new FormData();
    //añadiendo los valores del formulario al formData
    for (const key in formValues){
      if(formValues[key]){ // verifica que el valor no sea undefined o null
        formData.append(key, formValues[key]);
        }
    }
    const response = await fetch(`${BASEURL}/${id}`, {
        method: "PUT",
        body:formData
    });
        Swal.fire({
            title: "Do you want to Update the User?",
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: "Updating",
            denyButtonText: `Don't Updating`
        })
        .then(async (result) => {
    /* Read more about isConfirmed, isDenied below */
            if (result.isConfirmed) {
                const updateUser = await response.json();
                setEditMode(false);
                setFormValues(updateUser);
                Swal.fire("Update!", "", "success");
            } else if (result.isDenied) {
                Swal.fire("Changes are not Update", "", "info");
            }
        });
};