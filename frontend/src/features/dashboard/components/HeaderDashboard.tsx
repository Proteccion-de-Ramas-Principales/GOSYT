import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContexts";
import { useNotificationsApi } from "@/features/notifications/api/useNotificationsApi";
import {
  capitalizeFirst as capFirst,
  fullName,
} from "@/utils/formatters/names";
import {
  Menu,
  MenuItem,
  MenuButton,
  MenuDivider,
  FocusableItem,
} from "@szhsin/react-menu";
import "@szhsin/react-menu/dist/index.css";
import "@szhsin/react-menu/dist/transitions/zoom.css";
import {
  RiArrowDownSLine,
  RiLogoutCircleRLine,
  RiNotification3Line,
  RiSettings3Line,
} from "react-icons/ri";
import {
  Home,
  ChevronRight,
  Menu as MenuIcon,
  CheckCheck,
  Trash2,
  Check,
} from "lucide-react";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Link, useLocation } from "react-router-dom";

interface HeaderDashboardProps {
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export default function HeaderDashboard({
  onToggleSidebar,
  isSidebarOpen,
}: HeaderDashboardProps) {
  const {
    user,
    logout,
    notificationCount,
    notifications,
    clearNotifications,
    setInitialNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useAuth();
  const {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
  } = useNotificationsApi();
  const location = useLocation();

  useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;
    getMyNotifications()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setInitialNotifications(data);
        }
      })
      .catch((err) => {
        console.warn(
          "No se pudieron cargar las notificaciones persistentes:",
          err,
        );
      });
    return () => {
      isMounted = false;
    };
  }, [user?.id, getMyNotifications, setInitialNotifications]);

  const handleMarkAllAsRead = async () => {
    markAllNotificationsAsRead();
    try {
      await markAllAsRead();
    } catch (err) {
      console.warn(
        "Error al marcar todas las notificaciones como leídas:",
        err,
      );
    }
  };

  const handleClearAll = async () => {
    clearNotifications();
    try {
      await clearAllNotifications();
    } catch (err) {
      console.warn("Error al limpiar notificaciones:", err);
    }
  };

  const handleNotificationClick = async (notifId: number) => {
    markNotificationAsRead(notifId);

    // si el Id supera el maximo entero de postgres es temporal de socket y no exite en la bd
    const MAX_PG_INT = 2147483647;
    if (notifId > MAX_PG_INT) {
      return; // Ya se leyo en memoria, no requiere peticion HTTP
    }
    // Si es un Id real de base de datos (1,2,3..), se persiste en PostgresSQL
    try {
      await markAsRead(notifId);
    } catch (err) {
      console.warn("Error al marcar notificación:", err);
    }
  };

  const getRouteMeta = (pathname: string) => {
    if (pathname.includes("/work-orders")) {
      return {
        title: "Órdenes de trabajo",
        subtitle: "Gestiona, asigna y supervisa el trabajo de tu equipo",
      };
    }
    if (pathname.includes("/perfil")) {
      return {
        title: "Mi Perfil",
        subtitle: "Administra tu información personal y preferencias",
      };
    }
    if (pathname.includes("/created-empleado")) {
      return {
        title: "Cargar Personal",
        subtitle: "Registra nuevos empleados en la plataforma",
      };
    }
    if (pathname.includes("/view-employees")) {
      return {
        title: "Personal",
        subtitle: "Visualiza y administra el equipo de trabajo",
      };
    }
    if (pathname.includes("/billing")) {
      return {
        title: "Facturación",
        subtitle: "Historial de pagos y estado de suscripción",
      };
    }
    if (pathname.includes("/upgrade")) {
      return {
        title: "Mejorar Plan",
        subtitle: "Elige el plan ideal para tu empresa",
      };
    }
    if (pathname.includes("/superadmin")) {
      return {
        title: "SuperAdmin",
        subtitle: "Panel general de administración",
      };
    }
    if (pathname.includes("/soporte")) {
      return {
        title: "Soporte Técnico",
        subtitle: "Canales oficiales de asistencia y resolución de incidencias",
      };
    }
    return {
      title: "Dashboard",
      subtitle: "Resumen general de operaciones",
    };
  };

  const meta = getRouteMeta(location.pathname);

  return (
    <header className="bg-brand-card h-16 border-b border-brand-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Móvil: Botón Hamburguesa + Logo GOSYT */}
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-brand-text hover:bg-brand-bg transition-colors cursor-pointer border border-brand-border/80 focus:outline-hidden focus:ring-2 focus:ring-brand-accent/50"
          aria-label={isSidebarOpen ? "Cerrar menú" : "Abrir menú"}
        >
          <MenuIcon className="w-5 h-5 text-brand-text" />
        </button>
        <div className="flex items-center gap-2">
          <div className="bg-brand-dark p-1 rounded-lg">
            <img
              src="/gosyt.png"
              alt="GOSYT logo"
              className="w-6 h-6 object-contain"
            />
          </div>
          <span className="font-bold text-base tracking-tight text-brand-text">
            GOSYT
          </span>
        </div>
      </div>

      {/* Escritorio: Breadcrumb y subtítulo */}
      <div className="hidden lg:flex flex-col justify-center">
        <div className="flex items-center gap-1.5 text-xs text-brand-text-muted mb-0.5">
          <Home className="w-4 h-4 text-brand-accent shrink-0" />
          <ChevronRight className="w-3.5 h-3.5 text-brand-text-muted/60 shrink-0" />
          <span className="font-semibold text-brand-text">{meta.title}</span>
        </div>
        <p className="text-xs text-brand-text-muted leading-tight">
          {meta.subtitle}
        </p>
      </div>

      {/* Navegación Derecha: Notificaciones + Perfil */}
      <nav className="flex items-center gap-2 sm:gap-3">
        {/* Navegacion Notificaciones */}
        <Menu
          menuButton={
            <MenuButton
              className="relative cursor-pointer p-2 rounded-xl hover:bg-brand-bg transition-colors text-brand-text border border-transparent hover:border-brand-border"
              aria-label="Ver notificaciones"
            >
              <RiNotification3Line className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-error text-white py-0.5 px-1.5 box-content rounded-full text-[10px] font-bold animate-pulse shadow-xs">
                  {notificationCount}
                </span>
              )}
            </MenuButton>
          }
          transition
          arrow
          align="end"
        >
          <FocusableItem>
            {({ closeMenu }) => (
              <div className="flex items-center justify-between w-full px-4 py-2.5">
                <h1 className="text-brand-text-muted font-bold text-xs uppercase tracking-wider">
                  Notificaciones ({notifications.length})
                </h1>
                {notifications.length > 0 && (
                  <div className="flex items-center gap-2.5">
                    {notificationCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAllAsRead();
                        }}
                        title="Marcar todas como leídas"
                        className="inline-flex items-center gap-1 text-[11px] text-brand hover:text-brand-dark font-medium cursor-pointer transition-colors"
                      >
                        <CheckCheck size={13} />
                        <span>Marcar leídas</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearAll();
                        closeMenu();
                      }}
                      title="Limpiar todo el historial"
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                    >
                      <Trash2 size={12} />
                      <span>Limpiar</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </FocusableItem>

          <MenuDivider className="my-1 border-gray-500/20" />

          {notifications.length === 0 ? (
            <MenuItem
              disabled
              className="p-4 text-center text-xs text-brand-text-muted italic justify-center cursor-default opacity-75"
            >
              Sin notificaciones nuevas
            </MenuItem>
          ) : (
            notifications.map((n) => (
              <MenuItem key={n.id} className="p-0 hover:bg-transparent">
                <div className="flex items-center justify-between w-full border-b border-gray-500/10 hover:bg-brand-bg transition-colors">
                  <Link
                    to={n.link || "/dashboard/work-orders"}
                    onClick={() => handleNotificationClick(n.id)}
                    className={`text-brand-text-muted flex flex-1 items-center gap-3.5 py-3 px-4 min-w-0 ${
                      !n.isRead ? "bg-brand/5 font-medium" : "opacity-85"
                    }`}
                  >
                    <img
                      src={n.fromAvatar || "/avatarsinperfil.jpg"}
                      alt={n.title || ""}
                      className="w-9 h-9 object-cover rounded-full border border-brand-secondary/30 shrink-0"
                    />
                    <div className="text-xs flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {!n.isRead && (
                            <span
                              className="w-2 h-2 rounded-full bg-brand shrink-0 animate-pulse"
                              title="No leída"
                            />
                          )}
                          <span className="font-bold text-brand-text truncate">
                            {n.title}
                          </span>
                        </div>
                        <span className="text-[9px] opacity-60 shrink-0 font-mono">
                          {new Date(
                            n.date || n.createdAt || Date.now(),
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-brand-text-muted leading-tight opacity-80 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  </Link>

                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleNotificationClick(n.id);
                      }}
                      title="Marcar como leída"
                      className="p-2 mr-2 text-slate-400 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              </MenuItem>
            ))
          )}
        </Menu>

        {/* Navegacion Perfil */}
        <Menu
          menuButton={
            <MenuButton className="text-brand-text font-bold flex items-center gap-x-2.5 cursor-pointer hover:bg-brand-bg p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl transition-colors border border-transparent hover:border-brand-border">
              <ImageWithFallback
                src={user?.avatar}
                alt={user?.firstName}
                fallbackSrc={"/avatarsinperfil.jpg"}
                className="w-8 h-8 object-cover rounded-full border border-brand-border"
              />
              <span className="hidden sm:inline text-sm font-semibold text-brand-text">
                {fullName(user?.firstName, user?.firstLastName) || "Usuario"}
              </span>
              <RiArrowDownSLine className="hidden sm:inline text-brand-text-muted text-base" />
            </MenuButton>
          }
          transition
          arrow
          gap={5}
          align="end"
        >
          <MenuItem>
            <Link
              to="/dashboard/perfil"
              className="rounded-lg transition-colors text-brand-text-muted flex items-center gap-x-4 py-2 px-6 flex-1"
            >
              <ImageWithFallback
                src={user?.avatar}
                alt={user?.firstName}
                fallbackSrc={"/avatarsinperfil.jpg"}
                className="w-8 h-8 object-cover rounded-full"
              />
              <div className="flex flex-col text-sm">
                <span className="text-brand-text-muted text-sm font-bold">
                  {capFirst(user?.role)}
                </span>
                <span className="text-brand-text-muted text-xs">
                  {user?.email}
                </span>
              </div>
            </Link>
          </MenuItem>
          <hr className="border-[#6495ED] my-2 mx-2 opacity-30" />
          <MenuItem>
            <Link
              to="/dashboard/perfil"
              className="rounded-lg transition-colors text-brand-text-muted flex items-center gap-x-4 py-2 px-6 flex-1"
            >
              <RiSettings3Line className="w-4 h-4" />
              <span>Configuración</span>
            </Link>
          </MenuItem>
          <MenuItem>
            <button
              className="rounded-lg transition-colors text-brand-text-muted flex items-center gap-x-4 py-2 px-6 flex-1 cursor-pointer hover:text-brand-error"
              onClick={logout}
            >
              <RiLogoutCircleRLine className="w-4 h-4" />
              <span>Cerrar sesión</span>
            </button>
          </MenuItem>
        </Menu>
      </nav>
    </header>
  );
}
