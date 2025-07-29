import PropTypes from 'prop-types';


export default function Header({rol}) {
  return (
    <header className='bg-amber-300'>
       <h1 className="text-2xl font-bold mb-4 ">
        {rol=== 'jefe' ? 'Dashboard de Jefe' : 'Dashboard de Empleado'}
      </h1>
    </header>
  )
}

Header.propTypes = {
    rol: PropTypes.string.isRequired
}
