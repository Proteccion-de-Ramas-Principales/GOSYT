
import PropTypes from 'prop-types';

export default function Sidebar({user}) {
  return (
    <>
      <aside className="w-64 bg-white p-4 border-r border-gray-300  md:h-full">
      {/* Perfil */}
        <div className="flex flex-col items-center mb-8">
          {user.image? <img src= {`${user.image.secure_url}`} alt='Perfil' /> : <img src='avatar.png' alt='Perfil por defecto' />}
          <h2 className="mt-4 text-xl font-semibold">{user.nombre} {user.apellido}</h2>
          <p className="text-gray-500">Cargo: {user.rol === 'jefe' ? user.cargo : user.cargo}</p>
          <p className='text-gray-500'>Correo electronico: {user.rol === 'jefe' ? user.email : user.email}</p>
        </div>
      </aside>
    </>
    
  )
}

Sidebar.propTypes = {
    user: PropTypes.shape({
        nombre: PropTypes.string.isRequired,
        apellido: PropTypes.string.isRequired,
        email: PropTypes.string,
        cargo: PropTypes.string,
        rol: PropTypes.string.isRequired,
        image: PropTypes.shape({
            secure_url: PropTypes.string,
        }),
    }).isRequired,
};