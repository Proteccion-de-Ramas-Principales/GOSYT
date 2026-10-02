// Clasificación de fallos del refresh token.
// - RefreshAuthError: el servidor respondió 401 o no hay sesión válida.
//   ÚNICO caso que justifica borrar la sesión local y desloguear.
// - RefreshNetworkError: red caída, CORS, timeout o 5xx del backend.
//   Fallo TRANSITORIO: no se borra nada, se conserva localStorage
//   para reintentar cuando vuelva la conexión.
export class RefreshAuthError extends Error {
    readonly isAuthError = true;
}

export class RefreshNetworkError extends Error {
    readonly isAuthError = false;
}

// true = fallo transitorio (conservar sesión), false = fallo de auth (borrar).
// Incluye TypeError porque fetch lo lanza en fallos de red/CORS.
export function isTransientRefreshError(error: unknown): boolean {
    if (error instanceof RefreshNetworkError) return true;
    if (error instanceof RefreshAuthError) return false;
    if (error instanceof TypeError) return true;
    return false;
}

export async function refreshToken() {
    const API_URL = import.meta.env.VITE_API_URL_DEV
        ? import.meta.env.VITE_API_URL_DEV
        : (import.meta.env.VITE_API_URL || "");

    let response: Response;
    try {
        response = await fetch(`${API_URL}/gosyt/refresh`, {
            method: "POST",
            credentials: "include",
        });
    } catch {
        throw new RefreshNetworkError("Sin conexión con el servidor");
    }

    if (!response.ok) {
        if (response.status === 401) {
            throw new RefreshAuthError("No hay sesión válida");
        }
        throw new RefreshNetworkError(`Servidor no disponible (${response.status})`);
    }

    const result = await response.json();

    if (!result?.data?.accessToken) {
        throw new RefreshAuthError("El servidor no devolvió un accessToken");
    }

    return result.data;
}
