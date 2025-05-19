
import usePerfil from "../../Hook/usePerfil";


const PerfilUser = () => {
    const {perfil, loading, error} = usePerfil();

    if(loading) return <p>Cargando...</p>
    if(error) return <p>Error:{error}</p>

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
};
export default PerfilUser;
// This component fetches and displays the user profile using the custom hook usePerfil.