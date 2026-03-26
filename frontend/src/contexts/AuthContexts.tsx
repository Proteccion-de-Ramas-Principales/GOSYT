/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import { useAuthApi } from '@/features/auth/api/useAuthApi';
import { Iuser } from '@/types/auth.js';
import { Icompany } from '@/types/company';
import { Isubscription } from '@/types/subcription';
import { getAuthData, clearAuthData, saveAuthData } from '@/utils/auth-storage';
import { useSocket } from '@/hooks/useSocket';


// interface para el contexto
interface AuthContextType {
    user: Iuser | null;
    employees: Iuser[];
    company: Icompany | null;
    subscription: Isubscription | null; // Añadido
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: Iuser ) => void;
    setCompany: (company: Icompany ) => void;
    setEmployees: (employees: Iuser[]) => void;
    setToken: (token: string ) => void;
    setSubscription: (subscription: Isubscription) => void;
    refreshProfile: () => Promise<void>;
    logout: () => void;
}

// interface para los props
interface IAuthProviderProps {
    children: React.ReactNode;
}

// crear el contexto
const AuthContext = createContext<AuthContextType | null>(null);

// provider
export const AuthProvider: React.FC<IAuthProviderProps> = ({ children }) => {
    // Estados
    const [user, setUser] = useState<Iuser | null>(null);
    const [employees, setEmployees] = useState<Iuser[]>([]);
    const [company, setCompany] = useState<Icompany | null>(null);
    const [subscription, setSubscription] = useState<Isubscription | null>(null); // Añadido
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const { getAllUsersByCompany, getMe } = useAuthApi();

    //  UseEffext para obtener token y usuario del localstorage enviado del login.Demo
    useEffect(() => {
        const dataAuthLocal = getAuthData();
        if (dataAuthLocal?.token && dataAuthLocal?.user) {
            setToken(dataAuthLocal.token);
            setUser(dataAuthLocal.user);
            setCompany(dataAuthLocal.company);
            setSubscription(dataAuthLocal.subscription); // Añadido
        }
        setIsLoading(false);
    }, []);

    // obtener todos los empleados de la empresa 
    useEffect(() => {
        const isOwnerOrJefe = company?.id && (user?.role === 'owner' || user?.role === 'jefe');
        if (!isOwnerOrJefe) return;

        const fetchEmployees = async () => {
            if (!company?.id) return;
            const data = await getAllUsersByCompany(company.id);
            if (data) setEmployees(data);
        };

        // Carga inicial
        fetchEmployees();

        // Refetch al recuperar el foco de ventana (fallback si WS se cae)
        window.addEventListener('focus', fetchEmployees);

        // Polling cada 60 segundos como fallback robusto
        const interval = setInterval(() => {
            if (subscription?.status === "active"){
                fetchEmployees();
            }
        }, 60000);
  
    
        return () => {
            window.removeEventListener('focus', fetchEmployees);
            clearInterval(interval);
        };
    }, [company?.id, user?.role, getAllUsersByCompany]);

    // WebSocket: solo owner/jefe escuchan cambios de empleados en tiempo real
    const isOwnerOrJefe = user?.role === 'owner' || user?.role === 'jefe';
    const handleEmployeeUpdated = useCallback((updatedEmployee: any) => {
        setEmployees((prev) =>
            prev.map((emp) => emp.id === updatedEmployee.id ? { ...emp, ...updatedEmployee } : emp)
        );
    }, []);

    useSocket({
        companyId: isOwnerOrJefe ? company?.id : null,
        onEmployeeUpdated: handleEmployeeUpdated,
    });

    // Borrar del localstorage y cerrar sesion
    const logout = () => {
        setUser(null);
        setToken(null);
        setEmployees([]);
        setSubscription(null); // Añadido
        clearAuthData();
    };

    // Función para refrescar el perfil (p. ej. tras un pago)
    const refreshProfile = async () => {
        try {
            const data = await getMe();
            if (data && data?.user) {
                // Actualizar estados
                setUser(data.user);
                if (data.company) setCompany(data.company);
                if (data.subscription) setSubscription(data.subscription);

                console.log("refrehs profile", data);
                
                // Actualizar localStorage para que persista el refresco
                const currentData = getAuthData();
                if (currentData) {
                    saveAuthData(
                        data.user,
                        currentData.token,
                        data.company || currentData.company,
                        data.subscription || currentData.subscription
                    );
                }
            }
        } catch (error) {
            console.error("Error refreshing profile:", error);
        }
    };

    // Saber si hay sesión activa
    const isAuthenticated = !!token || !!user;


    // useMemo: evita recalcular el valor del contexto en cada render
    const value = useMemo(
        () => ({
            user,
            employees,
            token,
            company,
            subscription, // Añadido
            isAuthenticated,
            isLoading,
            logout,
            setEmployees,
            setUser,
            setToken,
            setCompany,
            setSubscription, // Añadido
            refreshProfile
        }),
        [user, employees, token, company, subscription, isAuthenticated, isLoading, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {

    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe usarse dentro de un AuthProvider")
    };
    return context
};