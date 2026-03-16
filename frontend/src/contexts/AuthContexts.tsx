/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState, useEffect, } from 'react';
import { useAuthApi } from '@/hooks/useAuthApi';
import { Iuser, Icompany } from '@/types/auth.js';
import { getAuthData, clearAuthData, saveAuthData } from '@/utils/auth-storage';


// interface para el contexto
interface AuthContextType {
    user: Iuser | null;
    employees: Iuser[];
    company: Icompany | null;
    subscription: any | null; // Añadido
    token: string | null;
    isAuthenticated: boolean;
    setUser: (user: Iuser ) => void;
    setCompany: (company: Icompany ) => void;
    setEmployees: (employees: Iuser[]) => void;
    setToken: (token: string ) => void;
    setSubscription: (subscription: any) => void;
    refreshProfile: () => Promise<void>;
    logout: () => void;
}

// interface para los props
interface AuthProviderProps {
    children: React.ReactNode;
}

// crear el contexto
const AuthContext = createContext<AuthContextType | null>(null);

// provider
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    // Estados
    const [user, setUser] = useState<Iuser | null>(null);
    const [employees, setEmployees] = useState<Iuser[]>([]);
    const [company, setCompany] = useState<Icompany | null>(null);
    const [subscription, setSubscription] = useState<any | null>(null); // Añadido
    const [token, setToken] = useState<string | null>(null);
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
    }, []);

    // obtener todos los empleados de la empresa 
    useEffect(() => {
        if (company?.id && user?.role === 'owner') {
            const getAllEmployees = async () => {

                const employees = await getAllUsersByCompany(company.id, {
                    success: "Empleados cargados",
                    errorTitle: "Error al cargar empleados"
                });
                if (employees) {
                    setEmployees(employees);
                }

            };
            getAllEmployees();
        }
    }, [company?.id, user?.role, getAllUsersByCompany]);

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
            if (data && data.user) {
                // Actualizar estados
                setUser(data.user);
                if (data.company) setCompany(data.company);
                if (data.subscription) setSubscription(data.subscription);
                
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
            logout,
            setEmployees,
            setUser,
            setToken,
            setCompany,
            setSubscription, // Añadido
            refreshProfile
        }),
        [user, employees, token, company, subscription, isAuthenticated, logout]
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