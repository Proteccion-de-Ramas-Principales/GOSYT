
export async function refreshToken(){
    const API_URL = import.meta.env.VITE_API_URL_DEV
        ? import.meta.env.VITE_API_URL_DEV
        : (import.meta.env.VITE_API_URL || "");

        const response = await fetch(`${API_URL}/gosyt/refresh`,{
            method: "POST",
            credentials: "include",
        });

        if(!response.ok) throw new Error("No Hay sesion valida");

        const result = await response.json();

        if (!result?.data?.accessToken) {
        throw new Error("El servidor no devolvió un accessToken");
    }

        return result.data;
}