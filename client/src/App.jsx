
import {Routes, Route} from 'react-router-dom'
import Home from './components/Home/Home'
import {Productos} from './components/Dummy/Productos.jsx'
import { BuscarUsuarios } from './components/BuscarUsuarios/BuscarUsuarios.jsx'
import MyApi from './components/MyApi/MyApi.jsx'

import './App.css'
import FormLogin from './components/Register_Login/login.jsx'
import PerfilUser from './components/PefilUser/PerfilUser.jsx'

function App() {
  

  return (

    <>
      <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/miapi" element={<MyApi/>} />
            <Route path="/login" element={<FormLogin/>} />
            <Route path='/play' element={<BuscarUsuarios/>}/>
            <Route path="/Dummy" element={<Productos />} />
            <Route path="/perfil" element={<PerfilUser/>} />
      </Routes>
    </>
  )
}

export default App
