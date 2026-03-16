import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import HomePage from './components/landing/HomePage'
import RegisterPage from './features/auth/pages/RegisterPage'
import LoginPage from './features/auth/pages/LoginPage'
import DashboardLayout from './layouts/DashboardLayout'
import ProfilePage from './pages/dashboard/ProfilePage'
import HomeDashboard from './pages/dashboard/HomeDashboard'
import UploadEmployees from './pages/dashboard/UploadEmployees'
import ViewEmployees from './pages/dashboard/ViewEmployees'
import PaymentSuccess from './pages/payment/PaymentSuccess'
import PaymentCancel from './pages/payment/PaymentCancel'
import UpgradePlanPage from './pages/dashboard/UpgradePlanPage'
import BillingPanel from './pages/dashboard/BillingPanel'
import NotFoundPage from './components/landing/NotFoundPage'
import { PrivateRoute } from './routes/PrivateRoute'

import './App.css'




function App() {


  return (


    <Routes>
      {/* Página principal GOSYT */}
      <Route path='/' element={<MainLayout />}>
        <Route index element={<HomePage />} />
      </Route>

      {/* Páginas de Registro e Inicio de sesión */}
      <Route path='/demo' element={<RegisterPage />} />
      <Route path='/login' element={<LoginPage />} />

      {/* Páginas protegidas por autenticación */}
      <Route element={<PrivateRoute />}>
        <Route path='/dashboard' element={<DashboardLayout />}>
          <Route index element={<HomeDashboard/>} />
          <Route path='/dashboard/perfil' element={<ProfilePage/>} />
          <Route path='/dashboard/work-orders' element={<HomeDashboard/>} />
          <Route path='/dashboard/created-empleado' element={<UploadEmployees/>} />
          <Route path='/dashboard/view-employees' element={<ViewEmployees/>} />
          <Route path='/dashboard/billing' element={<BillingPanel />} />
          <Route path='/dashboard/upgrade' element={<UpgradePlanPage />} />
        </Route>
        
        {/* Rutas de Pago (Fuera del layout de dashboard para enfoque total) */}
        <Route path='/success' element={<PaymentSuccess />} />
        <Route path='/cancel' element={<PaymentCancel />} />
      </Route>

      {/* Página 404 */}
      <Route path='*' element={<NotFoundPage />} />


    </Routes>
  )

}

export default App
