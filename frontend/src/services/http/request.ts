import type { IApiResponse } from "@/types/apiResponse";
import {
    setMemoryAccessToken,
    clearMemoryAccessToken,
    getMemoryAccessToken
} from "@/utils/access-token";
import { RefreshAuthError, RefreshNetworkError } from "@/features/auth/api/refreshToken";



export interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    headers?: Record<string, string>;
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
    console.log("token obtenido desde request: ", accessToken);
    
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
                    console.log("token si ya esta refrescando: ", newToken);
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
                let refreshRes: Response;
                try {
                    refreshRes = await fetch(`${API_URL}/gosyt/refresh`, {
                        method: 'POST',
                        credentials: "include",
                    });
                } catch {
                    throw new RefreshNetworkError("Sin conexión con el servidor");
                }

                if (!refreshRes.ok) {
                    if (refreshRes.status === 401) {
                        throw new RefreshAuthError("No se pudo refrescar el token");
                    }
                    throw new RefreshNetworkError(`Servidor no disponible (${refreshRes.status})`);
                }

                const refreshData = await refreshRes.json();
                const newAccessToken = refreshData?.data?.accessToken;
                console.log("nuevo token", newAccessToken);

                if (!newAccessToken) {
                    throw new Error("El token retornado por el servidor no es válido");
                }

                // Guardar el nuevo token en memoria
                setMemoryAccessToken(newAccessToken);
                console.log("nuevo token en memoria: ", newAccessToken);

                // Disparar evento para notificar el cambio de token
                window.dispatchEvent(new CustomEvent(
                    'auth:token-refreshed', 
                    {detail:{newAccessToken}}
                ));

                console.log("token disparado: " , window.dispatchEvent);
                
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
                if (refreshError instanceof RefreshAuthError) {
                    // Fallo de auth real: sí se limpia y se fuerza logout.
                    clearMemoryAccessToken();
                    window.dispatchEvent(new CustomEvent('auth-logout'));
                    throw new Error("Sesión expirada");
                }
                // Fallo transitorio (red/5xx): NO se borra la sesión ni se
                // dispara logout. Se propaga el error para toast/reintento.
                throw refreshError;
            }
        }

        // Intentar leer JSON
        let data = null;
        try {
            data = await res.json();
        } catch (err: any) {
            data = { message: res.statusText || 'Error', err };
        }

        return data;

    } catch (error: any) {
        // Si el error ya fue manejado (como lanzar "Sesión expirada"), lo re-lanzamos
        throw error;
    }
}

