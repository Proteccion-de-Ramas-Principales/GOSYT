import type { IApiResponse } from "@/types/apiResponse";
import { 
    setMemoryAccessToken,
    clearMemoryAccessToken,
    getMemoryAccessToken
} from "@/utils/access-token";



export interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
    onErrorMessage?: (data: string ) => string | undefined;
    onSuccessMessage?: (data: string ) => string | undefined;
};
 
interface FailedRequest {
    resolve: (token: string | null) => void;
    reject: (error: any) => void;
}


// Variables para manejar el refresco de tokens de forma robusta
let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (
    error: any,
    accessToken: string | null = null
) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        }else {
            prom.resolve(accessToken);
        }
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
): Promise<IApiResponse<T>> {

    

    const {
        method = 'GET',
        headers = {},
        onErrorMessage,
    } = options;

    const API_URL = import.meta.env.VITE_API_URL_DEV 
        ? import.meta.env.VITE_API_URL_DEV 
        : (import.meta.env.VITE_API_URL || "");
    
    // Normalizar el enpoint
    const cleanEndpoint = enpoint.startsWith("/") ? enpoint.slice(1) : enpoint;
    const url = `${API_URL}/gosyt/${cleanEndpoint}`;


    const isFormData = payload instanceof FormData; 
    const headersObj: Record<string, string> = { ...headers };
    
    if (!isFormData) headersObj['Content-Type'] = 'application/json';

    const accessToken = getMemoryAccessToken();
    
    if (accessToken && !headersObj["Authorization"]){

        headersObj["Authorization"] = `Bearer ${accessToken}`;
    }

    const fetchOptions: RequestInit = {
        method,
        headers: headersObj,
        credentials: "include",
    };

    if (isFormData) {
        // Fetch maneja automáticamente el Content-Type para FormData
        delete (fetchOptions.headers as Record<string, string> )['Content-Type'];
    }

    const canHaveBody = !['GET', 'HEAD'].includes(method.toUpperCase());
    if (canHaveBody && payload) {
        fetchOptions.body = isFormData ? payload : JSON.stringify(payload)
    }

    try {
        const res = await fetch(url, fetchOptions);

        // --- LÓGICA DE REFRESH TOKEN ---
        const isRefreshEndpoint = cleanEndpoint === 'refresh';

        if (res.status === 401 && !isRefreshEndpoint) {
            
            if (isRefreshing) {
                // Si ya se está refrescando el token, encolamos esta petición
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(newToken => {
                    // Reintentar con el nuevo token
                    const newHeaders = { 
                        ...headersObj, 
                        Authorization: `Bearer ${newToken}` 
                    };
                    return request(
                        enpoint, 
                        payload, 
                        { 
                            ...options, 
                            headers: newHeaders 
                        }
                    );
                }).catch(err => Promise.reject(err));
            }

            isRefreshing = true;

            try {
                // Intentar refrescar el token
                const refreshRes = await fetch(`${API_URL}/gosyt/refresh`, {
                    method: 'POST',
                    credentials: "include",
                }); 

                if (!refreshRes.ok) throw new Error("No se pudo refrescar el token");

                const refreshData = await refreshRes.json();
                const newAccessToken = refreshData?.data?.accessToken;

                if (!newAccessToken) {
                    throw new Error("El token retornado por el servidor no es válido");
                }

                // Guardar el nuevo token en memoria
                setMemoryAccessToken(newAccessToken);

                // Disparar evento para notificar el cambio de token
                window.dispatchEvent(new CustomEvent(
                    'auth:token-refreshed', 
                    {detail:{newAccessToken}}
                ));
                
                // Procesar la cola con el nuevo token
                processQueue(null, newAccessToken);

                isRefreshing = false;

                // Reintentar la petición original
                const retryHeaders = { 
                    ...headersObj, 
                    Authorization: `Bearer ${newAccessToken}` 
                };

                return request(
                    enpoint, 
                    payload, 
                    { 
                        ...options, 
                        headers: retryHeaders 
                    }
                );

            } catch (refreshError) {
                processQueue(refreshError, null);
                isRefreshing = false;
                clearMemoryAccessToken();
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

        return data;

    } catch (error: any) {
        // Si el error ya fue manejado (como lanzar "Sesión expirada"), lo re-lanzamos
        throw error;
    }
}

