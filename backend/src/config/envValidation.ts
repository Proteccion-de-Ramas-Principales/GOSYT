import { shouldRunPostgresSync } from './dbPostgres';

export type SupportedNodeEnv = 'development' | 'dev' | 'local' | 'staging' | 'production';

const SUPPORTED_ENVS = new Set<string>([
    'development',
    'dev',
    'local',
    'staging',
    'production',
]);

const INSECURE_JWT_SECRETS = new Set<string>(['default_refresh_secret']);
const MIN_CLOUD_JWT_LENGTH = 32;

export class EnvValidationError extends Error {
    public readonly issues: string[];

    constructor(issues: string[]) {
        super(
            `Configuración de entorno inválida:\n- ${issues.join('\n- ')}`
        );
        this.name = 'EnvValidationError';
        this.issues = issues;
    }
}

export interface EnvValidationResult {
    nodeEnv: SupportedNodeEnv;
    isLocalDev: boolean;
    warnings: string[];
    enabledModules: {
        stripe: boolean;
        cloudinary: boolean;
        resend: boolean;
    };
}

const getTrimmed = (env: NodeJS.ProcessEnv, key: string): string =>
    (env[key] || '').trim();

const validateFrontendOrigin = (
    rawUrl: string,
    nodeEnv: SupportedNodeEnv,
    issues: string[]
): void => {
    if (!rawUrl) {
        issues.push('FRONTEND_URL es obligatoria en staging y production.');
        return;
    }
    if (rawUrl.includes('*')) {
        issues.push('FRONTEND_URL no debe contener comodines (*).');
        return;
    }

    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        issues.push('FRONTEND_URL debe ser una URL válida.');
        return;
    }

    if (parsed.username || parsed.password) {
        issues.push('FRONTEND_URL no debe incluir credenciales incorporadas.');
    }
    if (parsed.pathname !== '/' && parsed.pathname !== '') {
        issues.push('FRONTEND_URL debe especificar únicamente el origen (sin rutas).');
    }
    if (parsed.search || parsed.hash) {
        issues.push('FRONTEND_URL no debe incluir query params ni fragmentos.');
    }

    const isLoopback =
        parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

    if (nodeEnv === 'production' && parsed.protocol !== 'https:') {
        issues.push('FRONTEND_URL debe utilizar protocolo https:// en production.');
    } else if (
        nodeEnv === 'staging' &&
        parsed.protocol !== 'https:' &&
        !(parsed.protocol === 'http:' && isLoopback)
    ) {
        issues.push(
            'FRONTEND_URL debe utilizar protocolo https:// en staging cuando no es localhost/127.0.0.1.'
        );
    }
};

/**
 * Valida variables de entorno al arranque sin exponer valores ni duplicar conexiones reales.
 */
export const validateEnvironmentOnStartup = (
    env: NodeJS.ProcessEnv = process.env
): EnvValidationResult => {
    const issues: string[] = [];
    const warnings: string[] = [];

    const rawNodeEnv = getTrimmed(env, 'NODE_ENV').toLowerCase();
    if (!rawNodeEnv || !SUPPORTED_ENVS.has(rawNodeEnv)) {
        issues.push(
            `NODE_ENV es obligatorio y debe ser uno de: development, dev, local, staging, production (recibido: "${rawNodeEnv || 'vacío'}").`
        );
        throw new EnvValidationError(issues);
    }

    const nodeEnv = rawNodeEnv as SupportedNodeEnv;
    const isLocalDev = shouldRunPostgresSync(nodeEnv);

    // 1. Secretos JWT obligatorios en todos los entornos
    const jwtSecret = getTrimmed(env, 'JWT_SECRET');
    const jwtRefreshSecret = getTrimmed(env, 'JWT_REFRESH_SECRET');

    if (!jwtSecret || INSECURE_JWT_SECRETS.has(jwtSecret)) {
        issues.push('JWT_SECRET es obligatorio y no puede estar vacío ni usar valores inseguros.');
    } else if (!isLocalDev && jwtSecret.length < MIN_CLOUD_JWT_LENGTH) {
        issues.push(`JWT_SECRET debe tener al menos ${MIN_CLOUD_JWT_LENGTH} caracteres en ${nodeEnv}.`);
    }

    if (!jwtRefreshSecret || INSECURE_JWT_SECRETS.has(jwtRefreshSecret)) {
        issues.push('JWT_REFRESH_SECRET es obligatorio y no puede estar vacío ni usar valores predeterminados inseguros.');
    } else if (!isLocalDev && jwtRefreshSecret.length < MIN_CLOUD_JWT_LENGTH) {
        issues.push(`JWT_REFRESH_SECRET debe tener al menos ${MIN_CLOUD_JWT_LENGTH} caracteres en ${nodeEnv}.`);
    }

    if (jwtSecret && jwtRefreshSecret && jwtSecret === jwtRefreshSecret) {
        if (isLocalDev) {
            warnings.push('JWT_SECRET y JWT_REFRESH_SECRET son iguales; usa secretos distintos.');
        } else {
            issues.push(`JWT_SECRET y JWT_REFRESH_SECRET deben ser distintos en ${nodeEnv}.`);
        }
    }

    // 2. FRONTEND_URL en staging/production
    if (!isLocalDev) {
        validateFrontendOrigin(getTrimmed(env, 'FRONTEND_URL'), nodeEnv, issues);
    }

    // 3. Alternativas reales de conexión PostgreSQL (dbPostgres.ts) y MongoDB (dbClient.ts)
    if (!isLocalDev) {
        const hasPgUrl = Boolean(getTrimmed(env, 'DATABASE_URL'));
        const hasPgVars =
            Boolean(getTrimmed(env, 'POSTGRES_HOST')) &&
            Boolean(getTrimmed(env, 'POSTGRES_USER')) &&
            Boolean(getTrimmed(env, 'POSTGRES_PASSWORD')) &&
            Boolean(getTrimmed(env, 'POSTGRES_DB'));

        if (!hasPgUrl && !hasPgVars) {
            issues.push(
                'Configuración de PostgreSQL incompleta: define DATABASE_URL o (POSTGRES_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB).'
            );
        }

        const hasMongoUri = Boolean(getTrimmed(env, 'MONGO_URI'));
        const hasAtlasVars =
            Boolean(getTrimmed(env, 'USERDB')) &&
            Boolean(getTrimmed(env, 'PASSWORDDB')) &&
            Boolean(getTrimmed(env, 'DB_HOST')) &&
            Boolean(getTrimmed(env, 'DB_NAME'));

        if (!hasMongoUri && !hasAtlasVars) {
            issues.push(
                'Configuración de MongoDB incompleta: define MONGO_URI o (USERDB, PASSWORDDB, DB_HOST, DB_NAME).'
            );
        }
    }

    // 4. Módulos opcionales con sus alternativas reales
    // Stripe: STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET
    const stripeKey = getTrimmed(env, 'STRIPE_SECRET_KEY');
    const stripeWebhook = getTrimmed(env, 'STRIPE_WEBHOOK_SECRET');
    let stripeEnabled = false;
    if (stripeKey && stripeWebhook) {
        stripeEnabled = true;
    } else if (stripeKey || stripeWebhook) {
        issues.push(
            'Configuración parcial de Stripe: define tanto STRIPE_SECRET_KEY como STRIPE_WEBHOOK_SECRET, o deja ambas vacías.'
        );
    } else {
        warnings.push('Módulo Stripe deshabilitado (STRIPE_SECRET_KEY y STRIPE_WEBHOOK_SECRET ausentes).');
    }

    // Cloudinary: CLOUD_NAME + API_KEY + API_SECRET
    const cloudName = getTrimmed(env, 'CLOUD_NAME');
    const cloudKey = getTrimmed(env, 'API_KEY');
    const cloudSecret = getTrimmed(env, 'API_SECRET');
    const cloudCount = [cloudName, cloudKey, cloudSecret].filter(Boolean).length;
    let cloudinaryEnabled = false;
    if (cloudCount === 3) {
        cloudinaryEnabled = true;
    } else if (cloudCount > 0) {
        issues.push(
            'Configuración parcial de Cloudinary: define CLOUD_NAME, API_KEY y API_SECRET completos, o deja los tres vacíos.'
        );
    } else {
        warnings.push('Módulo Cloudinary deshabilitado (CLOUD_NAME, API_KEY, API_SECRET ausentes).');
    }

    // Resend: RESEND_API_KEY es suficiente (EMAIL_FROM tiene fallback legítimo en email.service.ts)
    const resendKey = getTrimmed(env, 'RESEND_API_KEY');
    const emailFrom = getTrimmed(env, 'EMAIL_FROM');
    let resendEnabled = false;
    if (resendKey) {
        resendEnabled = true;
    } else if (emailFrom) {
        issues.push(
            'Configuración parcial de Resend: EMAIL_FROM está definida pero falta RESEND_API_KEY.'
        );
    } else {
        warnings.push('Módulo Resend deshabilitado (RESEND_API_KEY ausente).');
    }

    if (issues.length > 0) {
        throw new EnvValidationError(issues);
    }

    return {
        nodeEnv,
        isLocalDev,
        warnings,
        enabledModules: {
            stripe: stripeEnabled,
            cloudinary: cloudinaryEnabled,
            resend: resendEnabled,
        },
    };
};
