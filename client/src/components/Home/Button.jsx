import propTypes from 'prop-types'

export default function Button({children}) {
  return (
    <button className="bg-[#01C3C3] hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded">
        {children}
    </button>
  )
}

Button.propTypes = {
    children: propTypes.node.isRequired
}  
