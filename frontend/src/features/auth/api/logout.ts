export async function logoutRequest(): Promise<void> {
    const API_URL = import.meta.env.DEV
        ? (import.meta.env.VITE_API_URL_DEV ?? import.meta.env.VITE_API_URL ?? "")
        : (import.meta.env.VITE_API_URL ?? "");

    try {
        await fetch(`${API_URL}/gosyt/logout`, {
            method: "POST",
            credentials: "include",
        });
    } catch {
        // Si falla la red al cerrar sesión, la limpieza local sigue garantizando cierre en UI.
    }
}
