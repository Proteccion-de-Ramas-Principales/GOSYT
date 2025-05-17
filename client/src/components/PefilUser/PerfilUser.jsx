import  {useEffect, useState} from "react";

function PerfilUser() {
    const [perfil, setPerfil] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
        try {
            const response = await fetch("http://localhost:4000/usuario/perfil", {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}` // Asegúrate de que el token esté almacenado en localStorage
                }
            });

            if (!response.ok) {
                const errorData = await response.text();
                console.error("Error response:", errorData);
                throw new Error("Network response was not ok");
            }
            const data = await response.json();
            console.log("Perfil de usuario:", data);
            setPerfil(data);
            
        } catch (error) {
            console.error("Error fetching user data:", error);
            }
        };
        fetchUser();
    }, []);

    return (
        
        <div>
            <h1>Perfil de Usuario</h1>
            {perfil ? (
                <div>
                    <p><strong>Nombre:</strong> {perfil.nombre}</p>
                    <p><strong>Apellido:</strong> {perfil.apellido}</p>
                    <p><strong>Edad:</strong> {perfil.edad}</p>
                    <img src={`${perfil.image.secure_url}`} alt="Perfil" />
                </div>
            ) : (
                <p>Cargando perfil...</p>
            )}
        </div>
    );
}

export default PerfilUser;