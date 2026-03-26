import { Iuser } from "@/types/auth";
import { Icompany } from "@/types/company";


// Guardar datos de autenticacion en LocalStorage
export const saveAuthData = (user: Iuser | Iuser[], token: string, company: Icompany, subscription: any) => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    if (token) localStorage.setItem("token", token);
    if (company) localStorage.setItem("company", JSON.stringify(company));
    if (subscription) localStorage.setItem("subscription", JSON.stringify(subscription));
};

// Obtener datos de autenticacion del localstorage
export const getAuthData = () =>{
    const user: Iuser | any = localStorage.getItem("user");
    const token: string | any = localStorage.getItem("token");
    const company: Icompany | any = localStorage.getItem("company");
    const subscription: any = localStorage.getItem("subscription");

    if(user && token) {
        return {
            token,
            user: JSON.parse(user),
            company: JSON.parse(company),
            subscription: JSON.parse(subscription),
        }
    }

    return null;
};

// Eliminar datos de autenticacion del ususario
export const clearAuthData = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("company");
    localStorage.removeItem("subscription");
}