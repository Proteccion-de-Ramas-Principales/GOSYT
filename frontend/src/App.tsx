import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import HomePage from "./components/landing/HomePage";
import TermsPage from "./pages/legal/TermsPage";
import PrivacyPage from "./pages/legal/PrivacyPage";
import SecurityPage from "./pages/legal/SecurityPage";
//import RegisterPage from './features/auth/pages/RegisterPage'
import LoginPage from "./features/auth/pages/LoginPage";
import PlanDemoPage from "./features/lead/pages/PlanDemoPage";
import LeadCorrectionPage from "./features/lead/pages/LeadCorrectionPage";
import DashboardLayout from "./layouts/DashboardLayout";
import ProfilePage from "@/features/profile/pages/ProfilePage";
import HomeDashboard from "@/features/dashboard/pages/HomeDashboard";
import UploadEmployees from "@/features/employees/pages/UploadEmployees";
import ViewEmployees from "@/features/employees/pages/ViewEmployees";
import PaymentSuccess from "@/features/subscriptions/pages/payment/PaymentSuccess";
import PaymentCancel from "@/features/subscriptions/pages/payment/PaymentCancel";
import UpgradePlanPage from "./features/subscriptions/pages/UpgradePlanPage";
import BillingPanel from "@/features/subscriptions/pages/BillingPanel";
import NotFoundPage from "./components/landing/NotFoundPage";
import { PrivateRoute } from "./routes/PrivateRoute";
import WorkOrdersPage from "@/features/work-orders/pages/WorkOrdersPage";
import AdminMain from "@/features/dashboard-superAdmin/page/AdminMainPage";
import SupportPage from "@/features/dashboard/pages/SupportPage";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Página principal GOSYT */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="terminos" element={<TermsPage />} />
        <Route path="privacidad" element={<PrivacyPage />} />
        <Route path="seguridad" element={<SecurityPage />} />
      </Route>

      {/* Páginas de Registro e Inicio de sesión */}
      <Route path="/onboarding-premium-gosyt" />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/plan-demo" element={<PlanDemoPage />} />
      <Route path="/corregir-solicitud" element={<LeadCorrectionPage />} />

      {/* Páginas protegidas por autenticación */}
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<HomeDashboard />} />
          <Route path="perfil" element={<ProfilePage />} />
          <Route path="work-orders" element={<WorkOrdersPage />} />
          <Route path="created-empleado" element={<UploadEmployees />} />
          <Route path="view-employees" element={<ViewEmployees />} />
          <Route path="billing" element={<BillingPanel />} />
          <Route path="upgrade" element={<UpgradePlanPage />} />
          <Route path="superadmin" element={<AdminMain />} />
          <Route path="soporte" element={<SupportPage />} />
        </Route>

        {/* Rutas de Pago (Fuera del layout de dashboard para enfoque total) */}
        <Route path="/success" element={<PaymentSuccess />} />
        <Route path="/cancel" element={<PaymentCancel />} />
      </Route>

      {/* Página 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
