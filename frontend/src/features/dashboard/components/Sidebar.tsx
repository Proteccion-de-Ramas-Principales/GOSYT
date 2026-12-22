import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ClipboardList,
  UserPlus,
  Users,
  CreditCard,
  Zap,
  Headphones,
  Shield,
  X,
} from "lucide-react";
import { RiLogoutCircleRLine } from "react-icons/ri";
import { useAuth } from "@/contexts/AuthContexts";
import { capitalizeFirst as capFirst } from "@/utils/formatters/names";
import { useMyFeedbackQuery } from "@/features/feedback/hooks/useMyFeedback";
import SubscriptionStatus from "./SubscriptionStatus";
import SupportModal from "./SupportModal";

interface SidebarProps {
  onNavigate?: () => void;
}

const SidebarDashboard = ({ onNavigate }: SidebarProps) => {
  const { user, company, subscription, logout } = useAuth();
  const location = useLocation();
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const { data: myFeedbackData } = useMyFeedbackQuery(
    Boolean(user && user.role !== "superadmin")
  );
  const supportUnreadCount = myFeedbackData?.unreadCount ?? 0;

  const getPlanName = (planId: number | any) => {
    if (planId === 1) return "Demo";
    if (planId === 2) return "Emprendedor";
    if (planId === 5) return "Profesional";
    if (planId === 6) return "Empresarial";
    return "Sin plan";
  };

  const handleLogout = () => {
    onNavigate?.();
    logout();
  };

  const isActive = (path: string) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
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

  const isOwner = user?.role === "owner";
  const isJefe = user?.role === "jefe";
  const isTecnico = user?.role === "tecnico";
  const isSuperAdmin = user?.role === "superadmin";

  return (
    <div className="bg-brand-dark w-full h-full p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* Parte superior: Logo, Selector de Empresa y Menú */}
      <div className="flex flex-col">
        {/* Logo y Botón de cierre móvil */}
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-white p-1 rounded-full shadow-xs">
              <img
                src="/gosyt.png"
                alt="Logo de GOSYT"
                className="w-8 h-8 object-contain"
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              GOSYT
            </span>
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

        {/* Identificador de Empresa */}
        <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-white truncate">
            {capFirst(company?.companyName || "GOSYT Demo Company")}
          </span>
          <span className="text-[10px] text-brand-accent px-1.5 py-0.5 rounded bg-brand-accent/15 font-mono">
            {capFirst(user?.role || "Técnico")}
          </span>
        </div>

        {/* Lista de navegación */}
        <nav aria-label="Navegación principal">
          <ul className="flex flex-col gap-1">
            {/* Dashboard General */}
            {/* <li>
              <Link
                to="/dashboard"
                onClick={onNavigate}
                className={getLinkClass("/dashboard")}
              >
                <LayoutDashboard className={getIconClass("/dashboard")} />
                <span>Dashboard</span>
              </Link>
            </li> */}

            {/* Órdenes de trabajo: visible para todos los roles (owner, jefe, técnico) */}
            {(isOwner || isJefe || isTecnico) && (
              <li>
                <Link
                  to="/dashboard/work-orders"
                  onClick={onNavigate}
                  className={getLinkClass("/dashboard/work-orders")}
                >
                  <ClipboardList
                    className={getIconClass("/dashboard/work-orders")}
                  />
                  <span>Órdenes de trabajo</span>
                </Link>
              </li>
            )}

            {/* Rutas administrativas de Owner y Jefe */}
            {(isOwner || isJefe) && (
              <>
                <li>
                  <Link
                    to="/dashboard/created-empleado"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/created-empleado")}
                  >
                    <UserPlus
                      className={getIconClass("/dashboard/created-empleado")}
                    />
                    <span>Cargar personal</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/view-employees"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/view-employees")}
                  >
                    <Users
                      className={getIconClass("/dashboard/view-employees")}
                    />
                    <span>Ver personal</span>
                  </Link>
                </li>
              </>
            )}

            {/* Facturación y Planes solo para Owner */}
            {isOwner && (
              <>
                <li>
                  <Link
                    to="/dashboard/billing"
                    onClick={onNavigate}
                    className={getLinkClass("/dashboard/billing")}
                  >
                    <CreditCard
                      className={getIconClass("/dashboard/billing")}
                    />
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

            {/* Panel SuperAdmin si aplica */}
            {isSuperAdmin && (
              <li>
                <Link
                  to="/dashboard/superadmin"
                  onClick={onNavigate}
                  className={getLinkClass("/dashboard/superadmin")}
                >
                  <Shield className={getIconClass("/dashboard/superadmin")} />
                  <span>Panel SuperAdmin</span>
                </Link>
              </li>
            )}

            {/* Soporte Técnico: Página dedicada y responsive */}
            <li>
              <Link
                to="/dashboard/soporte"
                onClick={onNavigate}
                className={getLinkClass("/dashboard/soporte")}
              >
                <Headphones className={getIconClass("/dashboard/soporte")} />
                <span className="flex-1">Soporte técnico</span>
                {supportUnreadCount > 0 && (
                  <span
                    aria-label={`${supportUnreadCount} respuestas nuevas de soporte`}
                    className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-brand-accent text-brand-dark text-[11px] font-bold"
                  >
                    {supportUnreadCount}
                  </span>
                )}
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
          className="w-full bg-brand-accent text-brand-dark font-bold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 hover:bg-brand-accent/90 transition-all duration-150 shadow-xs cursor-pointer"
        >
          <RiLogoutCircleRLine className="w-5 h-5 text-brand-dark shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>

      {/* Modal interactivo de Soporte Técnico */}
      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />
    </div>
  );
};

export default SidebarDashboard;
