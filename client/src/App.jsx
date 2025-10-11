import {Routes, Route, BrowserRouter, Outlet} from 'react-router-dom'
import Layout from './layout/LayoutPrincipal'
import Home from './pages/HomePrincipal'
import RegistreDemo from './Auth/Registre.Demo'
import LoginDemo from './Auth/Login.Demo'
import './App.css'

import { PrivateRoute } from './utils/PrivateRoutes'
import { AuthProvider } from './contexts/AuthContexts'
import HomePrincipal from './pages/HomePrincipal'
import LayoutPrincipal from './layout/LayoutPrincipal'
import LayoutDashboard from './layout/LayoutDashboard'
import HomeDashboard from './pages/HomeDashboard'
import PerfilDemo from './pages/PerfilDemo'
import NotFound from './pages/NotFound'




function App() {


  return (
    <AuthProvider >
      
        <Routes>
          //Pagina principal GOSYT
          <Route path='/' element={<LayoutPrincipal/>}> 
            <Route index element={<HomePrincipal/>}/>
          </Route>

          // Paginas de Registro e incio de sesion Ususarios Demo
          <Route path='/demo' element={<RegistreDemo/>}/>
          <Route path='/login' element={<LoginDemo/>}/>

          // Pagina de 404
          <Route path='*' element={<NotFound/>}/>

          //Paginas protegidas por Autenticacion de usuario
          <Route element={<PrivateRoute/>}>
            //layout DashboardDemo
            <Route path='/dashboardemo' element={<LayoutDashboard/>}>
              <Route index element={<HomeDashboard/>}/>
              <Route path='/dashboardemo/perfil' element={<PerfilDemo/>}/>
            </Route>
          </Route>


        </Routes>
      
    </AuthProvider>
  )
    
}

export default App
