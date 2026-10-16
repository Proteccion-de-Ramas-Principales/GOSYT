import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  UserPlus,
  Users,
  CreditCard,
  Zap,
  Headphones,
  X,
} from "lucide-react";
import { RiLogoutCircleRLine, RiArrowDownSLine } from "react-icons/ri";
import { useAuth } from "@/contexts/AuthContexts";
import { capitalizeFirst as capFirst } from "@/utils/formatters/names";
import SubscriptionStatus from "./SubscriptionStatus";

interface SidebarProps {
  onNavigate?: () => void;
}

const SidebarDashboard = ({ onNavigate }: SidebarProps) => {
  const { user, company, subscription, logout } = useAuth();
  const location = useLocation();

  const getPlanName = (planId: number | any) => {
    if (planId === 1) return "Demo";
    if (planId === 2) return "Basic";
    if (planId === 3) return "Pro";
    if (planId === 4) return "Enterprise";
    return "Sin plan";
  };

  const routerDashboard = (role: string) => {
    switch (role) {
      case "owner":
        return "/dashboard-owner";
      case "jefe":
        return "/dashboard-jefe";
      case "tecnico":
        return "/dashboard-tecnico";
      case "superadmin":
        return "/dashboard/superadmin";
      default:
        return "/dashboard";
    }
  };

  const handleLogout = () => {
    onNavigate?.();
    logout();
  };

  const dashboardPath = routerDashboard(user?.role || "");

  const isActive = (path: string) => {
    if (path === dashboardPath || path === "/dashboard") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const getLinkClass = (path: string) => {
    const active = isActive(path);
    return `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
      active
        ? "bg-brand-accent/20 border border-brand-accent/60 text-white font-semibold shadow-xs"
        : "text-slate-300 hover:text-white hover:bg-white/10 border border-transparent"
    }`;
  };

  const getIconClass = (path: string) => {
    const active = isActive(path);
    return `w-5 h-5 shrink-0 ${active ? "text-brand-accent" : "text-slate-400 group-hover:text-white"}`;
  };

  const isOwnerOrJefe = user?.role === "owner" || user?.role === "jefe";

  return (
    <div className="bg-brand-dark w-full h-full p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* Parte superior: Logo, Selector de Empresa y Menú */}
      <div className="flex flex-col">
        {/* Logo y Botón de cierre móvil */}
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-white p-1 rounded-full shadow-xs">
              <img src="/gosyt.png" alt="Logo de GOSYT" className="w-8 h-8 object-contain" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">GOSYT</span>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Cerrar menú lateral"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Selector / Card de Empresa */}
        <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer transition-colors mb-4">
          <span className="text-xs font-semibold text-white truncate max-w-42.5">
            {capFirst(company?.companyName || "Empresa GOSYT Demo")}
          </span>
          <RiArrowDownSLine className="text-white/60 text-lg shrink-0" />
        </div>

        {/* Lista de navegación */}
        <nav aria-label="Navegación principal">
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                to={dashboardPath}
                onClick={onNavigate}
                className={getLinkClass(dashboardPath)}
              >
                <LayoutDashboard className={getIconClass(dashboardPath)} />
                <span>Dashboard</span>
              </Link>
            </li>

            {isOwnerOrJefe && (
              <>
                <li>
                  <Link
                    to="/dashboard/work-orders"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/work-orders")}
                  >
                    <ClipboardList className={getIconClass("/dashboard/work-orders")} />
                    <span>Órdenes</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/created-empleado"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/created-empleado")}
                  >
                    <UserPlus className={getIconClass("/dashboard/created-empleado")} />
                    <span>Cargar personal</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/view-employees"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/view-employees")}
                  >
                    <Users className={getIconClass("/dashboard/view-employees")} />
                    <span>Ver personal</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/billing"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/billing")}
                  >
                    <CreditCard className={getIconClass("/dashboard/billing")} />
                    <span>Facturación</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/upgrade"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/upgrade")}
                  >
                    <Zap className={getIconClass("/dashboard/upgrade")} />
                    <span>Mejorar Plan</span>
                  </Link>
                </li>
              </>
            )}

            <li>
              <Link
                to="/tickets"
                onClick={onNavigate}
                className={getLinkClass("/tickets")}
              >
                <Headphones className={getIconClass("/tickets")} />
                <span>Soporte técnico</span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Parte inferior: Suscripción y Cerrar sesión */}
      <div className="flex flex-col gap-3 pt-4 border-t border-white/10 mt-4">
        <SubscriptionStatus
          status={subscription?.status || "expired"}
          expiresAt={subscription?.expiresAt || ""}
          planName={getPlanName(subscription?.planId || 0)}
        />

        <button
          type="button"
          onClick={handleLogout}
          className="w-full bg-brand-accent text-brand-dark font-bold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 hover:bg-brand-accent/90 transition-all duration-150 shadow-sm cursor-pointer"
        >
          <RiLogoutCircleRLine className="w-5 h-5 text-brand-dark shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
};

export default SidebarDashboard;
