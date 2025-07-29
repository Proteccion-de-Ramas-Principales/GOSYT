import propTypes from 'prop-types';

export default function ButtonEstado({children}) {
  return (
    <button>{children}</button>
  )
}



ButtonEstado.propTypes = {
  children: propTypes.string.isRequired
}
