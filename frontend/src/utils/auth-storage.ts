import { Iuser, Icompany } from "@/types/auth";


// Guardar datos de autenticacion en LocalStorage
export const saveAuthData = (user: Iuser, token:string, company:Icompany) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token)
    localStorage.setItem("company", JSON.stringify(company))
};

// Obtener datos de autenticacion del localstorage
export const getAuthData = () =>{
    const user: Iuser | any = localStorage.getItem("user");
    const token: string | any = localStorage.getItem("token");
    const company: Icompany | any = localStorage.getItem("company");

    if(user && token && company) {
        return {
            token,
            user: JSON.parse(user),
            company: JSON.parse(company)
        }
    }

    return null;
};

// Eliminar datos de autenticacion del ususario
export const clearAuthData = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("company");
}