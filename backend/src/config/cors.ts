const DEV_SYNC_ENVS = new Set(['development', 'dev', 'local']);

const DEV_ONLY_ORIGINS = [
    'https://torreserver-1.tail336f63.ts.net',
    'http://localhost:5173',
    'http://localhost:4000',
    'http://192.168.40.150',
    'http://192.168.40.150:5173',
    'http://192.168.40.150:4000',
    'http://100.102.36.67',
    'http://100.102.36.67:4000',
    'http://100.102.36.67:5173',
];

const normalizeOrigin = (origin?: string): string => {
    const trimmed = origin?.trim() || '';
    return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
};

export const getAllowedOrigins = (): string[] => {
    const normalizedEnv = (process.env.NODE_ENV || '').trim().toLowerCase();
    const isLocalDev = DEV_SYNC_ENVS.has(normalizedEnv);
    const frontendUrl = normalizeOrigin(process.env.FRONTEND_URL);

    const origins = [
        frontendUrl,
        'https://gosyt.vercel.app',
        ...(isLocalDev ? DEV_ONLY_ORIGINS : []),
    ].filter(Boolean);

    return [...new Set(origins)];
};

export const corsOriginValidator = (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
) => {
    const allowedOrigins = getAllowedOrigins();
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        callback(null, true);
    } else {
        callback(new Error(`CORS bloqueado para: ${origin}`));
    }
};
