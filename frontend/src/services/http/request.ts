import { getAuthData } from "@/utils/auth-storage";
export interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
    onErrorMessage?: (data: any) => string;
    onSuccessMessage?: (data: any) => string;
};

export interface PeticionResponse<T = any> {
    ok: boolean,
    data: T,
    message: string,
};

// Variables para manejar el refresco de tokens de forma robusta
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, accessToken: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) prom.reject(error);
        else prom.resolve(accessToken);
    });
    failedQueue = [];
};

/**
 * request - función genérica para hacer peticiones HTTP al backend con soporte para Refresh Token
 */
export async function request<T = any>(
    enpoint: string,
    payload: any = null,
    options: RequestOptions
): Promise<PeticionResponse<T>> {

    const {
        method = 'GET',
        headers = {},
        onErrorMessage,
        onSuccessMessage,
    } = options;

    const API_URL = import.meta.env.VITE_API_URL_DEV ? import.meta.env.VITE_API_URL_DEV : import.meta.env.VITE_API_URL;
    const url = `${API_URL}/gosyt/${enpoint}`;
    
    // Obtenemos el token actual del localStorage

    const getAccessToken = () => getAuthData()?.accessToken || null;
    const getRefreshToken = () => getAuthData()?.refreshToken || null;

    const isFormData = payload instanceof FormData; 
    const headersObj: Record<string, string> = { ...headers };
    
    if (!isFormData) headersObj['Content-Type'] = 'application/json';
    
    const token = getAccessToken();
    if (token) headersObj["Authorization"] = `Bearer ${token}`;

    const fetchOptions: RequestInit = {
        method,
        headers: headersObj,
    };

    if (isFormData) {
        // Fetch maneja automáticamente el Content-Type para FormData
        delete (fetchOptions.headers as any)['Content-Type'];
    }

    const canHaveBody = !['GET', 'HEAD'].includes(method.toUpperCase());
    if (canHaveBody && payload) {
        fetchOptions.body = isFormData ? payload : JSON.stringify(payload)
    }

    try {
        const res = await fetch(url, fetchOptions);

        // --- LÓGICA DE REFRESH TOKEN ---
        if (res.status === 401 && enpoint !== 'auth/refresh') {
            
            if (isRefreshing) {
                // Si ya se está refrescando el token, encolamos esta petición
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(newToken => {
                    // Reintentar con el nuevo token
                    const newHeaders = { ...headersObj, Authorization: `Bearer ${newToken}` };
                    return request(enpoint, payload, { ...options, headers: newHeaders });
                }).catch(err => Promise.reject(err));
            }

            isRefreshing = true;
            const refreshToken = getRefreshToken();

            if (!refreshToken) {
                isRefreshing = false;
                // No hay refresh token, forzar logout o redirigir
                window.dispatchEvent(new CustomEvent('auth-logout'));
                throw new Error("Sesión expirada");
            }

            try {
                // Intentar refrescar el token
                const refreshRes = await fetch(`${API_URL}/gosyt/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken })
                });

                if (!refreshRes.ok) throw new Error("No se pudo refrescar el token");

                const refreshData = await refreshRes.json();
                const newAccessToken = refreshData.accessToken;

                // Guardar el nuevo token
                localStorage.setItem("accessToken", newAccessToken);
                
                // Procesar la cola con el nuevo token
                processQueue(null, newAccessToken);
                isRefreshing = false;

                // Reintentar la petición original
                const retryHeaders = { ...headersObj, Authorization: `Bearer ${newAccessToken}` };
                return request(enpoint, payload, { ...options, headers: retryHeaders });

            } catch (refreshError) {
                processQueue(refreshError, null);
                isRefreshing = false;
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                window.dispatchEvent(new CustomEvent('auth-logout'));
                throw new Error("Sesión expirada");
            }
        }

        // Intentar leer JSON
        let data = null;
        try {
            data = await res.json();
        } catch (err: any) {
            data = { message: res.statusText || 'Error', err };
        }

        if (!res.ok) {
            const backendMessage = data?.message;
            const errorText = backendMessage ?? onErrorMessage?.(data) ?? "Error desconocido";
            throw new Error(errorText);
        }

        const successMessage = onSuccessMessage?.(data) ?? "Operacion exitosa";
        return { ok: true, data, message: successMessage };

    } catch (error: any) {
        // Si el error ya fue manejado (como lanzar "Sesión expirada"), lo re-lanzamos
        throw error;
    }
}

export { request as peticionAuth };