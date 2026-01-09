/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState, useEffect, } from 'react';
import { useAuthApi } from '../hooks/UseAuthApi.js';
import { Iuser } from '@/types/auth.js';



// interface User {
//     _id: string;
//     firstName: string;
//     secondName?: string;
//     firstLastName: string;
//     secondLastName?: string;
//     email: string;
//     role: "admin" | "jefe" | "tecnico";
//     company: {
//         _id: string,
//         name: string,
//     }
//     codigoPais?: string;
//     telefono?: string;
//     avatar?: string;
// }

interface AuthContextType {
    user: Iuser | null;
    employess: Iuser[];
    token: string | null;
    isAuthenticated: boolean;
    setUser: (user: Iuser | null) => void;
    setEmployess: (employess: Iuser[]) => void;
    setToken: (token: string | null) => void;
    logout: () => void;
}



const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<Iuser | null>(null);
    const [employess, setEmployess] = useState<Iuser[]>([]);
    const [token, setToken] = useState<string | null>(null);
    const { getAllUsersByCompany } = useAuthApi();

    // Obtener token y usuario del localstorage enviado del login.Demo
    useEffect(() => {
        const t = localStorage.getItem('token');
        const u = localStorage.getItem('user');
        if (t && u) {
            setToken(t);
            try {
                setUser(JSON.parse(u));
            } catch {
                setUser(null);
            }
        }
    }, []);

    // Obtener todos los empleados de la empresa 
    useEffect(() => {
        if (user?.company?._id && user?.role === 'admin') {
            getAllUsersByCompany(user?.company._id)
                .then(setEmployess)
                .catch(err => console.error("Error cargando empleados", err));
        }
    }, [user]);

    // Borrar del localstorage y cerrar sesion
    const logout = () => {
        setUser(null);
        setToken(null);
        setEmployess([]);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    // Saber si hay sesión activa
    const isAuthenticated = !!token || !!user;


    // useMemo: evita recalcular el valor del contexto en cada render
    const value = useMemo(
        () => ({
            user,
            employess,
            token,
            isAuthenticated,
            logout,
            setEmployess,
            setUser,
            setToken,
        }),
        [user, employess, token, isAuthenticated]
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