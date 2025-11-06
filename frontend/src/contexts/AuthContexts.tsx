/* eslint-disable react-refresh/only-export-components */
import  React, { createContext, useContext, useMemo, useState, useEffect } from 'react';


interface User {
    _id: string,
    firstName: string,
    secondName?: string,
    firstLastName?: string,
    secondLastName?: string,
    role?: string,
    codigoPais?: string,
    telefono?: string,
    email?: string,
    password?:string,
    avatar? : string,
}

interface AuthContextType{
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    logout: () => void;
}



const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps{
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string |null>(null);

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

    // Borrar del localstorage y cerrar sesion
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    // Saber si hay sesión activa
    const isAuthenticated  = !!token || !!user;

    // useMemo: evita recalcular el valor del contexto en cada render
    const value = useMemo(
        () => ({
            user,
            token,
            isAuthenticated,
            logout,
            setUser,
            setToken,
        }),
            [user, token, isAuthenticated]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {

    const context = useContext(AuthContext);
    if(!context){
        throw new Error("useAuth debe usarse dentro de un AuthProvider")
    };
    return context
};