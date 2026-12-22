import { useState, useEffect } from "react";
import { useLocation, Outlet } from "react-router-dom";
import Sidebar from "@/features/dashboard/components/Sidebar";
import HeaderDashboard from "@/features/dashboard/components/HeaderDashboard";
import OnboardingGuideModal, {
  getOnboardingStorageKey,
} from "@/features/dashboard/components/OnboardingGuideModal";
import { useAuth } from "@/contexts/AuthContexts";
import { useGlobalSocketListeners } from "@/hooks/useGlobalSocketListeners";

export default function DashboardLayout() {
  // Activar los listeners globales de WebSocket para notificaciones
  useGlobalSocketListeners();

  const { user } = useAuth();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Mostrar guía rápida automáticamente solo la primera vez que ingresa (excepto superadmin)
  useEffect(() => {
    if (!user?.id || user.role === "superadmin") return;
    const seen = localStorage.getItem(getOnboardingStorageKey(Number(user.id)));
    if (seen !== "true") {
      setIsGuideOpen(true);
    }
  }, [user?.id, user?.role]);

  // Estado para abrir/cerrar el sidebar en móviles
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const closeSidebar = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setSidebarOpen(false);
  };
  const toggleSidebar = () => setSidebarOpen((prev) => !prev);

  // Cerrar el drawer en móvil cuando cambie la ruta
  useEffect(() => {
    closeSidebar();
  }, [location.pathname]);

  // Cerrar el drawer con la tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSidebarOpen) {
        closeSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  // Bloquear scroll de fondo cuando el drawer móvil está abierto
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  return (
    <div className="min-h-screen flex bg-brand-bg text-brand-text antialiased">
      {/* Sidebar de escritorio: sticky a la izquierda (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:h-screen lg:sticky lg:top-0 lg:z-30 shrink-0 shadow-md">
        <Sidebar />
      </aside>

      {/* Drawer móvil accesible (< lg) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          isSidebarOpen ? "visible opacity-100" : "invisible opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isSidebarOpen}
      >
        {/* Backdrop oscuro con blur suave */}
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
          onClick={closeSidebar}
          aria-label="Cerrar menú de navegación"
        />

        {/* Panel lateral deslizante */}
        <div
          className={`fixed inset-y-0 left-0 w-64 max-w-[85vw] h-full shadow-2xl transform transition-transform duration-300 ease-in-out ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de navegación"
        >
          <Sidebar onNavigate={closeSidebar} />
        </div>
      </div>

      {/* Área principal: header superior + contenido fluido (sin scroll interno rígido) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <HeaderDashboard
          onToggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
        />
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
          <Outlet />
        </main>
      </div>

      {isGuideOpen && (
        <OnboardingGuideModal
          userId={user?.id ? Number(user.id) : undefined}
          userRole={user?.role}
          userName={user?.firstName}
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </div>
  );
}
