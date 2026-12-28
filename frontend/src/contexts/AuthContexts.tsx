/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAuthApi } from "@/features/auth/api/useAuthApi";
import { Iuser } from "@/types/auth.js";
import { Icompany } from "@/types/company";
import { Isubscription } from "@/types/subcription";
import { getAuthData, clearAuthData, saveAuthData } from "@/utils/auth-storage";
import { SocketProvider } from "@/contexts/SocketContext"; // Contexto global de WebSocket
import { refreshToken, isTransientRefreshError } from "@/features/auth/api/refreshToken";
import { logoutRequest } from "@/features/auth/api/logout";
import { showErrorToast } from "@/services/alert";
import { 
  setMemoryAccessToken ,
  clearMemoryAccessToken,
} from "@/utils/access-token";
// interface para el contexto
interface IAuthContextType {
  user: Iuser | null;
  employees: Iuser[];
  company: Icompany | null;
  subscription: Isubscription | null;
  setSubscription: (subscription: Isubscription) => void;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: Iuser) => void;
  setCompany: (company: Icompany) => void;
  setEmployees: (employees: Iuser[]) => void;
  setAccessToken: (token: string) => void;
  notificationCount: number;
  setNotificationCount: (count: number) => void;
  notifications: any[];
  addNotification: (n: any) => void;
  clearNotifications: () => void;
  setInitialNotifications: (list: any[]) => void;
  markNotificationAsRead: (id: number) => void;
  markAllNotificationsAsRead: () => void;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

// interface para los props
interface AuthProviderProps {
  children: React.ReactNode;
}

// crear el contexto
const AuthContext = createContext<IAuthContextType | null>(null);

// provider
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Estados
  const [user, setUser] = useState<Iuser | null>(null);
  const [employees, setEmployees] = useState<Iuser[]>([]);
  const [company, setCompany] = useState<Icompany | null>(null);
  const [subscription, setSubscription] = useState<Isubscription | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const { getMe } = useAuthApi();
    
    useEffect(()=>{
      // Escuchar cambio de token desde la request
      const handleTokenChange = (e: CustomEvent<{newAccessToken: string}>) => {
        setAccessToken(e.detail.newAccessToken);
      }
      
      window.addEventListener('auth:token-refreshed', handleTokenChange as EventListener);

      return () => window.removeEventListener('auth:token-refreshed', handleTokenChange as EventListener);
    },[]);

    //  UseEffect para obtener token y usuario del localstorage enviado del login.Demo
    useEffect(  ()  => {

      const restoreSession = async() => {

          try {
            const res = await refreshToken()
                setMemoryAccessToken(res.accessToken);
                setAccessToken(res.accessToken);

            await refreshProfile();    
    
          } catch (error) {
            console.error("Error al restaurar sesion", error);

            if (isTransientRefreshError(error)) {
                // Fallo de red/servidor: NO se borra la sesión local.
                // Se conserva localStorage para reintentar al recargar.
                showErrorToast("Sin conexión", "No se pudo contactar al servidor. Tus datos se conservan.");
            } else {
                // Fallo de auth real (401/sin sesión): sí se limpia todo.
                clearMemoryAccessToken();
                setAccessToken(null);
                clearAuthData();
            }

          } finally {

            setIsLoading(false);

          }
        
      }
      restoreSession();
    }, []);

    // Escuchar evento de logout forzado (ej. por expiración de refresh token)
    useEffect(() => {
      const handleForcedLogout = () => {
        logout();
      };

      window.addEventListener('auth-logout', handleForcedLogout);
      return () => window.removeEventListener('auth-logout', handleForcedLogout);
    }, []);


    // Borrar del localstorage, limpiar estado local y notificar al backend para limpiar cookie httpOnly
    const logout = () => {
      clearMemoryAccessToken();

      setUser(null);
      setAccessToken(null);
      setEmployees([]);
      setSubscription(null);
      setCompany(null);

      clearAuthData();
      void logoutRequest();
    };

  // Función para refrescar el perfil (p. ej. tras un pago o reiniicio de sesion)
  const refreshProfile = async () => {
    try {
      const data = await getMe();
      if (data && data?.user) {
        // Actualizar estados
        setUser(data.user);
        if (data.company) setCompany(data.company);
        if (data.subscription) setSubscription(data.subscription);

        // Actualizar localStorage para que persista el refresco
        const currentData = getAuthData();
        if (currentData) {
          saveAuthData(
            data.user,
            data.company || currentData.company,
            data.subscription || currentData.subscription,
          );
        }
      }
    } catch (error) {
      console.error("Error refreshing profile:", error);
    }
  };

  // Gestión de notificaciones locales y persistentes
  const addNotification = useCallback((n: any) => {
    setNotifications((prev) => [n, ...prev].slice(0, 20)); // Guardar últimas 20
    setNotificationCount((prev) => prev + 1);
  }, []);

  const setInitialNotifications = useCallback((list: any[]) => {
    setNotifications(list.slice(0, 20));
    const unread = list.filter((n) => !n.isRead).length;
    setNotificationCount(unread);
  }, []);

  const markNotificationAsRead = useCallback((id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setNotificationCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setNotificationCount(0);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setNotificationCount(0);
  }, []);

  // Saber si hay sesión activa
  const isAuthenticated = !!accessToken 

  // useMemo: evita recalcular el valor del contexto en cada render
  const value = useMemo(
    () => ({
      user,
      employees,
      accessToken,
      company,
      subscription,
      isAuthenticated,
      isLoading,
      logout,
      setEmployees,
      setUser,
      setAccessToken,
      setCompany,
      setSubscription,
      notificationCount,
      setNotificationCount,
      notifications,
      addNotification,
      clearNotifications,
      setInitialNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      refreshProfile,
    }),
    [
      user,
      employees,
      accessToken,
      company,
      subscription,
      isAuthenticated,
      isLoading,
      logout,
      notificationCount,
      notifications,
    ],
  );

  return (
    // SocketProvider envuelve a todos los hijos del AuthProvider.
    // Así el socket singleton está disponible en toda la app mediante useSocketCtx().
    // Se conecta automáticamente cuando company?.id exista (usuario logueado).
    <SocketProvider companyId={company?.id} accessToken={accessToken}>
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    </SocketProvider>
  );
};

export const useAuth = (): IAuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};
