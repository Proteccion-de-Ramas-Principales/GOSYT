import  {useState} from 'react';
import Swal from 'sweetalert2';
import usePerfil from "../../Hook/usePerfil";
import './PerfilUser.css'; // Asegúrate de tener un archivo CSS para estilos


const DashboardPerfilUser = () => {
    const {perfil, loading, error} = usePerfil();
    const [evidencia, setEvidencia] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [chatMessages, setChatMessages] = useState([]);

    // Función para subir la evidencia
    const handleFileChange = (e) => {
        setEvidencia(e.target.files[0]);
        console.log('Archivo seleccionado:', e.target.files[0]);
    };

    // Función para enviar evidencia (simulación)
    const handleEnviarEvidencia = async( ) => {

        const formData = new FormData();
        formData.append('evidence', evidencia);
        
        try {
            const response = await fetch('http://localhost:4000/evidence/postevidence', {
                method: 'POST',
                headers:{
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: formData

            });
            if(response.ok){
                const data = await response.json();
                Swal.fire({
                    icon: "success",
                    title: "Evidencia enviada",
                    text: `Archivo subido exitosamente`,
                    timer: 4000
                });
                console.log('Evidencia subida:', data);
            } else {
                const errorData = await response.json();
                Swal.fire({
                    icon: "error",
                    title: "Error al subir evidencia",
                    text: errorData.message || "Ocurrió un error al subir la evidencia",
                    timer: 5000
                });
            }

        } catch {
            Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "Ocurrio un error, intenta más tarde",
                    timer: 4000   
                });
        }
    
    }

    // Función para enviar mensajes de chat
    const handleSendMessage = () => {
        if (mensaje.trim() !== '') {
            setChatMessages([...chatMessages, {text: mensaje, sent: true}]);
            setMensaje('');
        }
    };


    if(loading) return <p>Cargando...</p>
    if(error) return <p>Error:{error}</p>

    return (
        <div className='dashboard'>
            <header className='header-dashboard'>
                <h1>Dashboard de Empleado</h1>
            </header>
            <section className='perfil'>
                
                {perfil ? (
                    <div className='perfil-info'>
                        {perfil.image ? <img src= {`${perfil.image.secure_url}` }alt='Perfil' /> : <img src='avatar.png' alt='Perfil por defecto' />}
                        <p><strong>Nombre:</strong> {perfil.nombre}</p>
                        <p><strong>Apellido:</strong> {perfil.apellido}</p>
                        <p><strong>Edad:</strong> {perfil.edad}</p>
                    </div>    
                ): (
                    <p>Cargando perfil...</p>
                )}
            </section>  

            <section className='enviar-evidencias'>
                <h2>Enviar Evidencias</h2>
                <input type='file' onChange={handleFileChange} />
                <button onClick={handleEnviarEvidencia}>Enviar</button>
            </section> 

            <section className='pedir-orden'>
                <h2>Solicitar Orden</h2>
                <form
                    onSubmit={(e)=>{
                        e.preventDefault();
                        alert('Orden solicitada!');
                    }}
                >
                    <textarea placeholder='Describe la orden...' rows={3} required></textarea>
                    <button type='submit'>Solicitar Orden</button>
                </form>  
            </section>

            <section className='comunicacion'>
                <h2> Comunicacion</h2>
                <div className='chat-box'>
                    {chatMessages.map((msg, index) => (
                        <div key={index}
                            className={msg.sent ? 'message-sent' : 'message-received'}
                        >
                            {msg.text}
                        </div>
                    ))}
                </div>
                <input
                    type='text'
                    value={mensaje}
                    onChange={(e) => setChatMessages(e.target.value)}
                    placeholder='Escribe un mensaje...'
                    
                />
                <button onClick={handleSendMessage}>Enviar</button> 
            </section>    
        </div>
    );
};
export default DashboardPerfilUser;
// This component fetches and displays the user profile using the custom hook usePerfil.