
import {Routes, Route} from 'react-router-dom'
import Home from './components/Home/Home'
// import {Productos} from './components/Dummy/Productos.jsx'
// import { BuscarUsuarios } from './components/BuscarUsuarios/BuscarUsuarios.jsx'
// import MyApi from './components/MyApi/MyApi.jsx'

import './App.css'
// import FormLogin from './components/Register_Login/login.jsx'
// import PerfilUser from './components/PefilUser/PerfilUser.jsx'
import { Layout } from './components/Home/Layout/Layout.jsx'

function App() {
  

  return (

    <>
      <Routes>
            <Route path="/" element={<Layout titleHeader="Home"><Home  /></Layout>} />
            {/* <Route path="/miapi" element={<Layout><MyApi/></Layout>} />
            <Route path="/login" element={<Layout><FormLogin/></Layout>} />
            <Route path='/play' element={<Layout><BuscarUsuarios/></Layout>}/>
            <Route path="/Dummy" element={<Layout><Productos /></Layout>} />
            <Route path="/perfil" element={<Layout><PerfilUser/></Layout>} /> */}
      </Routes>
    </>
  )
}

export default App
