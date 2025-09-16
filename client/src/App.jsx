import {Routes, Route, BrowserRouter, Outlet} from 'react-router-dom'
import Layout from './layout/layout'
import Home from './components/Home/Home'
import RegistreDemo from './Auth/Registre.Demo'
import LoginDemo from './Auth/Login.Demo'
import './App.css'



function App() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Layout/>}> 
          <Route index element={<Home/>}/>
        </Route>
        <Route path='/demo' element={<RegistreDemo/>}/>
        <Route path='/login' element={<LoginDemo/>}/>
        <Route path='*' element={<h1>404 Not Found</h1>}/>
      </Routes>
    </BrowserRouter>
  )
    
}

export default App
