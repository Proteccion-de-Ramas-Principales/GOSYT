import { Iuser } from "@/types/auth";
import { Icompany } from "@/types/company";
import { Isubscription } from "@/types/subcription";



// Guardar datos de autenticacion en LocalStorage
export const saveAuthData = (
    user: Iuser | Iuser[] | null, 
    company: Icompany | null, 
    subscription: any | null, 
) => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    if (company) localStorage.setItem("company", JSON.stringify(company));
    if (subscription) localStorage.setItem("subscription", JSON.stringify(subscription));
};

// Obtener datos de autenticacion del localstorage
export const getAuthData = () => {
    const user: Iuser | string | null= localStorage.getItem("user");
    const company: Icompany | string | null = localStorage.getItem("company");
    const subscription: Isubscription | string | null = localStorage.getItem("subscription");

    if(user && company && subscription) {
        return {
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
    localStorage.removeItem("company");
    localStorage.removeItem("subscription");
}