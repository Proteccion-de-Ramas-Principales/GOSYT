import { Link } from "react-router-dom";
// Icons libreria
import { RiCustomerService2Line, RiLogoutCircleRLine } from "react-icons/ri";
import { TbHeartRateMonitor } from "react-icons/tb";
import {
  AiOutlineTool,
  AiOutlineUsergroupAdd,
  AiOutlineCreditCard,
  AiOutlineThunderbolt,
} from "react-icons/ai";
//context
import { useAuth } from "@/contexts/AuthContexts";
//hook capitalizing
import { capitalizeFirst as capFirst } from "@/utils/formatters/names";
import SubscriptionStatus from "./SubscriptionStatus";

  const className = {
    subtitle:
      "text-brand-card flex items-center text-[14px] gap-4 py-2 px-4 rounded-lg hover:bg-white/10 transition-colors",
    icon: "text-brand-card w-5 h-5",
  };
  
  interface SidebarProps {
  onNavigate?: () => void;
}

const SidebarDashboard = ({ onNavigate }: SidebarProps) => {
  const { user, company, subscription, logout } = useAuth();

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

  return (
    <>
      <div
        className="bg-brand-dark w-full h-full p-4 flex flex-col justify-between overflow-y-auto select-none"
      >
        <div className="flex justify-center items-center">
          <div className="bg-white w-auto rounded-full mr-2">
            <img 
              src="/gosyt.png"
              alt="logo de Gosyt" 
              className="w-15" 
            />
          </div>
          <h1 className="text-center text-2xl text-white mt-2">GOSYT</h1>
        </div>
        <hr className="my-2 border-brand-accent" />

        <div className="flex justify-center items-center">
          <h2 className="text-center text-1xl font-extrabold text-white">
            {capFirst(company?.companyName || undefined)}
          </h2>
        </div>

        <hr className="my-1 border-brand-accent" />

        <div className="flex flex-col items-center mb-0.5">
          <div>
            <ul>
              <li>
                <Link to={routerDashboard(user?.role || "")} onClick={onNavigate} className={className.subtitle}>
                  <TbHeartRateMonitor className={className.icon} /> Dashboard
                </Link>
              </li>

              {/** Permisos para Dueño de Empresa registrada */}
              {user?.role === "owner" || user?.role === "jefe" ? (
                <>
                  <li>
                    <Link
                      to="/dashboard/work-orders"
                      onClick={onNavigate}
                      className={className.subtitle}
                    >
                      <AiOutlineTool className={className.icon} /> Ordenes
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/created-empleado"
                      onClick={onNavigate}
                      className={className.subtitle}
                    >
                      <AiOutlineUsergroupAdd className={className.icon} />{" "}
                      Cargar personal
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/view-employees"
                      onClick={onNavigate}
                      className={className.subtitle}
                    >
                      <AiOutlineUsergroupAdd className={className.icon} />
                      Ver personal
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/billing"
                      onClick={onNavigate}
                      className={className.subtitle}
                    >
                      <AiOutlineCreditCard className={className.icon} />
                      Facturación
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard/upgrade"
                      onClick={onNavigate}
                      className={className.subtitle}
                    >
                      <AiOutlineThunderbolt className={className.icon} />
                      Mejorar Plan
                    </Link>
                  </li>
                </>
              ) : (
                ""
              )}
              <li>
                <Link to="/tickets" onClick={onNavigate} className={className.subtitle}>
                  <RiCustomerService2Line className={className.icon} /> Soporte
                  técnico
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mb-0.5">
          {subscription ? (
            <div className="mt-auto mb-4">
              <SubscriptionStatus
                status={subscription.status || "expired"}
                expiresAt={subscription.expiresAt || ""}
                planName={getPlanName(subscription.planId || 0)} // Simplificado para este MVP
              />
            </div>
          ) : (
            <div className="mt-auto mb-4">
              <SubscriptionStatus
                status={"expired"}
                expiresAt={""}
                planName={getPlanName(0)} // Simplificado para este MVP
              />
            </div>
          )}
        </div>

        <div>
          <nav>
            <button
              onClick={handleLogout}
              className="text-brand-dark font-bold flex items-center gap-4 py-2 px-4 rounded-lg transition-colors bg-brand-accent cursor-pointer hover:bg-brand-accent/80"
            >
              <RiLogoutCircleRLine className="text-brand-dark" /> Cerrar sesión
            </button>
          </nav>
        </div>
      </div>
    </>
  );
};

export default SidebarDashboard;
