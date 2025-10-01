/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null)    ;

    // Obtener token y usuario del localstorage enviado del login.Demo
    useEffect(() => { 
        const t = localStorage.getItem('token');    
        const u = localStorage.getItem('usuario'); 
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

    const isAuthenticated = !!token || !!user;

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

export const useAuth = () => useContext(AuthContext);
