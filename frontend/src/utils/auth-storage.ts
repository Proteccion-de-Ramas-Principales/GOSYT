import { Iuser } from "@/types/auth";

// Guardar datos de autenticacion en LocalStorage
export const saveAuthData = (user: Iuser, token:string) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token)
};

// Obtener datos de autenticacion del localstorage
export const getAuthData = () =>{
    const user: Iuser | any = localStorage.getItem("user");
    const token: string | any = localStorage.getItem("token");

    if(user && token) {
        return {
            token,
            user: JSON.parse(user)
        }
    }

    return null;
};

// Eliminar datos de autenticacion del ususario
export const clearAuthData = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
}