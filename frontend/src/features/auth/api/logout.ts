import { getApiUrl } from "@/config/api";

export async function logoutRequest(): Promise<void> {
    const API_URL = getApiUrl();

    try {
        await fetch(`${API_URL}/gosyt/logout`, {
            method: "POST",
            credentials: "include",
        });
    } catch {
        // Si falla la red al cerrar sesión, la limpieza local sigue garantizando cierre en UI.
    }
}
