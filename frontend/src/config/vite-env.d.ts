/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_URL: string
    readonly VITE_API_URL_DEV: string
    // Feature Flags para módulos en integración
    readonly VITE_FEATURE_CHAT?: string
    readonly VITE_FEATURE_PHOTOS?: string
    readonly VITE_FEATURE_MATERIALS?: string
    readonly VITE_FEATURE_EXPENSES?: string
    readonly VITE_FEATURE_ATTENDANCE?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}

