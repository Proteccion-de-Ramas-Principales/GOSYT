import { Iuser } from "@/types/auth";
import { Icompany } from "@/types/company";
import { Isubscription } from "@/types/subcription";


// Guardar datos de autenticacion en LocalStorage
export const saveAuthData = (
    user: Iuser | Iuser[], 
    accessToken: string, 
    company: Icompany, 
    subscription: any, 
    refreshToken?: string
) => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    if (accessToken) localStorage.setItem("accessToken", accessToken);
    if (company) localStorage.setItem("company", JSON.stringify(company));
    if (subscription) localStorage.setItem("subscription", JSON.stringify(subscription));
    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};

// Obtener datos de autenticacion del localstorage
export const getAuthData = () => {
    const user: Iuser | string | null= localStorage.getItem("user");
    const accessToken: string | null = localStorage.getItem("accessToken");
    const refreshToken: string | null = localStorage.getItem("refreshToken");
    const company: Icompany | string | null = localStorage.getItem("company");
    const subscription: Isubscription | string | null = localStorage.getItem("subscription");

    if(user && accessToken && company && subscription) {
        return {
            accessToken,
            refreshToken,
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
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("company");
    localStorage.removeItem("subscription");
}