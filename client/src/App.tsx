import { Routes, Route } from 'react-router-dom'
import LayoutPrincipal from './layout/LayoutPrincipal'
import HomePrincipal from './pages/HomePrincipal'
import RegistreDemo from './Auth/Registre.Demo'
import LoginDemo from './Auth/Login.Demo'
import LayoutDashboard from './layout/LayoutDashboard'
import HomeDashboard from './pages/HomeDashboard'
import Perfil from './pages/Perfil'
import NotFound from './pages/NotFound'
import { PrivateRoute } from './utils/PrivateRoutes'
import { AuthProvider } from './contexts/AuthContexts'
import './App.css'




function App() {


  return (
    <AuthProvider >
      
        <Routes>
           {/* Página principal GOSYT */}
          <Route path='/' element={<LayoutPrincipal/>}> 
            <Route index element={<HomePrincipal/>}/>
          </Route>

           {/* Páginas de Registro e Inicio de sesión */}
          <Route path='/demo' element={<RegistreDemo/>}/>
          <Route path='/login' element={<LoginDemo/>}/>

          {/* Página 404 */}
          <Route path='*' element={<NotFound/>}/>

          {/* Páginas protegidas por autenticación */}
          <Route element={<PrivateRoute/>}>
            <Route path='/dashboardemo' element={<LayoutDashboard/>}>
              <Route index element={<HomeDashboard/>}/>
              <Route path='/dashboardemo/perfil' element={<Perfil/>}/>
            </Route>
          </Route>


        </Routes>
      
    </AuthProvider>
  )
    
}

export default App
