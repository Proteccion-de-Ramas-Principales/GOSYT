export function resolveApiUrl(options: {
    isDev: boolean;
    apiUrl?: string;
    apiUrlDev?: string;
    fallbackOrigin?: string;
}): string {
    const rawUrl = options.isDev
        ? (options.apiUrlDev || options.apiUrl || "")
        : (options.apiUrl || "");

    const normalized = rawUrl.trim().replace(/\/+$/, "");
    if (normalized) return normalized;

    return options.fallbackOrigin || "";
}

export function getApiUrl(fallbackToWindowOrigin = false): string {
    const fallbackOrigin =
        fallbackToWindowOrigin && typeof window !== "undefined"
            ? window.location.origin
            : "";

    return resolveApiUrl({
        isDev: import.meta.env.DEV,
        apiUrl: import.meta.env.VITE_API_URL,
        apiUrlDev: import.meta.env.VITE_API_URL_DEV,
        fallbackOrigin,
    });
}
