import {
    EnvValidationError,
    validateEnvironmentOnStartup,
} from '../../config/envValidation';

describe('Validación centralizada de entorno (A4.3.2.2)', () => {
    const validProdEnv = (): NodeJS.ProcessEnv => ({
        NODE_ENV: 'production',
        JWT_SECRET: 'prod_access_secret_con_al_menos_32_caracteres_123',
        JWT_REFRESH_SECRET: 'prod_refresh_secret_distinto_con_32_caracteres_456',
        FRONTEND_URL: 'https://gosyt.vercel.app',
        DATABASE_URL: 'postgresql://user:pass@db.internal:5432/gosyt',
        USERDB: 'atlas_user',
        PASSWORDDB: 'atlas_pass',
        DB_HOST: 'cluster0.example.mongodb.net',
        DB_NAME: 'gosyt_prod',
        STRIPE_SECRET_KEY: 'sk_test_dummy',
        STRIPE_WEBHOOK_SECRET: 'whsec_dummy',
        CLOUD_NAME: 'demo_cloud',
        API_KEY: 'demo_key',
        API_SECRET: 'demo_secret',
        RESEND_API_KEY: 're_dummy_key',
    });

    it('acepta configuración completa de production y alternativa de MONGO_URI / POSTGRES_*', () => {
        const resProd = validateEnvironmentOnStartup(validProdEnv());
        expect(resProd.nodeEnv).toBe('production');
        expect(resProd.isLocalDev).toBe(false);
        expect(resProd.enabledModules).toEqual({
            stripe: true,
            cloudinary: true,
            resend: true,
        });

        const altEnv: NodeJS.ProcessEnv = {
            NODE_ENV: 'staging',
            JWT_SECRET: 'staging_access_secret_32_chars_minimum_abc',
            JWT_REFRESH_SECRET: 'staging_refresh_secret_32_chars_minimum_xyz',
            FRONTEND_URL: 'https://torreserver-1.tail336f63.ts.net',
            POSTGRES_HOST: 'postgres_db',
            POSTGRES_USER: 'gosyt',
            POSTGRES_PASSWORD: 'secret',
            POSTGRES_DB: 'gosyt_staging',
            MONGO_URI: 'mongodb://mongo:27017/gosyt_staging',
        };
        const resStaging = validateEnvironmentOnStartup(altEnv);
        expect(resStaging.nodeEnv).toBe('staging');
        expect(resStaging.enabledModules).toEqual({
            stripe: false,
            cloudinary: false,
            resend: false,
        });
        expect(resStaging.warnings).toHaveLength(3);
    });

    it('aborta cuando NODE_ENV está ausente o tiene un valor desconocido', () => {
        expect(() => validateEnvironmentOnStartup({ ...validProdEnv(), NODE_ENV: '' })).toThrow(
            EnvValidationError
        );
        expect(() => validateEnvironmentOnStartup({ ...validProdEnv(), NODE_ENV: undefined })).toThrow(
            EnvValidationError
        );
        expect(() => validateEnvironmentOnStartup({ ...validProdEnv(), NODE_ENV: 'qa' })).toThrow(
            EnvValidationError
        );
    });

    it('exige secretos JWT en desarrollo y longitud >= 32 + separación en staging/production sin exponer valores', () => {
        expect(() =>
            validateEnvironmentOnStartup({
                NODE_ENV: 'development',
                JWT_SECRET: '   ',
                JWT_REFRESH_SECRET: 'dev_refresh',
            })
        ).toThrow('JWT_SECRET');

        expect(() =>
            validateEnvironmentOnStartup({
                NODE_ENV: 'development',
                JWT_SECRET: 'dev_access',
                JWT_REFRESH_SECRET: 'default_refresh_secret',
            })
        ).toThrow('JWT_REFRESH_SECRET');

        // Desarrollo permite secretos cortos pero no vacíos
        const devRes = validateEnvironmentOnStartup({
            NODE_ENV: 'development',
            JWT_SECRET: 'dev_access',
            JWT_REFRESH_SECRET: 'dev_refresh',
        });
        expect(devRes.isLocalDev).toBe(true);

        // Producción rechaza secretos cortos o iguales sin imprimir su valor
        const shortSecret = 'secreto_corto_no_imprimir';
        let captured: Error | undefined;
        try {
            validateEnvironmentOnStartup({
                ...validProdEnv(),
                JWT_SECRET: shortSecret,
                JWT_REFRESH_SECRET: shortSecret,
            });
        } catch (err) {
            captured = err as Error;
        }
        expect(captured).toBeInstanceOf(EnvValidationError);
        expect(captured?.message).not.toContain(shortSecret);
        expect(captured?.message).toContain('JWT_SECRET');
        expect(captured?.message).toContain('distintos');
    });

    it('rechaza FRONTEND_URL ausente, HTTP en production/staging remoto, con comodines o con credenciales', () => {
        expect(() =>
            validateEnvironmentOnStartup({ ...validProdEnv(), FRONTEND_URL: 'http://gosyt.vercel.app' })
        ).toThrow('https://');

        expect(() =>
            validateEnvironmentOnStartup({
                ...validProdEnv(),
                NODE_ENV: 'staging',
                FRONTEND_URL: 'http://staging-frontend.example.com',
            })
        ).toThrow('https://');

        expect(() =>
            validateEnvironmentOnStartup({ ...validProdEnv(), FRONTEND_URL: 'https://*.vercel.app' })
        ).toThrow('comodines');

        expect(() =>
            validateEnvironmentOnStartup({ ...validProdEnv(), FRONTEND_URL: 'https://user:pass@gosyt.vercel.app' })
        ).toThrow('credenciales');
    });

    it('acepta Resend solo con RESEND_API_KEY (EMAIL_FROM tiene fallback legítimo) y rechaza grupos parciales', () => {
        const envResendOnly = validProdEnv();
        delete envResendOnly.EMAIL_FROM;
        expect(validateEnvironmentOnStartup(envResendOnly).enabledModules.resend).toBe(true);

        const partialStripe = validProdEnv();
        delete partialStripe.STRIPE_WEBHOOK_SECRET;
        expect(() => validateEnvironmentOnStartup(partialStripe)).toThrow('Stripe');

        const partialCloud = validProdEnv();
        delete partialCloud.API_SECRET;
        expect(() => validateEnvironmentOnStartup(partialCloud)).toThrow('Cloudinary');

        const partialResend = validProdEnv();
        delete partialResend.RESEND_API_KEY;
        partialResend.EMAIL_FROM = 'noreply@gosyt.co';
        expect(() => validateEnvironmentOnStartup(partialResend)).toThrow('Resend');
    });

    it('en bootstrap() aborta antes de conectar PG, verificar migraciones, iniciar Socket.IO o escuchar HTTP', async () => {
        jest.resetModules();
        const callOrder: string[] = [];

        const connectPostgresMock = jest.fn(async () => {
            callOrder.push('connectPostgres');
        });
        const verifyMigrationsMock = jest.fn(async () => {
            callOrder.push('verifyMigrationsOnStartup');
            return { checked: true, pending: [] };
        });
        const initSocketMock = jest.fn(() => {
            callOrder.push('initSocketServer');
        });

        const noop = (_req: any, _res: any, next: any) => next?.();
        jest.doMock('../../routes/subscription.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/lead.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/auth.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/payment.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/user.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/workOrder.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/notification.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/superAdmin.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/feedback.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../routes/health.routes', () => ({ __esModule: true, default: noop }));
        jest.doMock('../../middlewares/security', () => ({
            helmetMiddleware: noop,
            authLimiter: noop,
            refreshLimiter: noop,
            leadsLimiter: noop,
        }));
        jest.doMock('../../config/cors', () => ({
            corsOriginValidator: jest.fn((_o: any, cb: any) => cb(null, true)),
        }));
        jest.doMock('../../config/dbClient', () => ({
            __esModule: true,
            default: { cerrandoBD: jest.fn().mockResolvedValue(undefined) },
        }));
        jest.doMock('../../config/dbPostgres', () => ({
            __esModule: true,
            default: { close: jest.fn().mockResolvedValue(undefined) },
            connectPostgres: connectPostgresMock,
            shouldRunPostgresSync: jest.fn(() => false),
        }));
        jest.doMock('../../migrations/startupCheck', () => ({
            verifyMigrationsOnStartup: verifyMigrationsMock,
        }));
        jest.doMock('../../sockets/socketServer', () => ({
            initSocketServer: initSocketMock,
        }));

        const origNodeEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'production';
        delete process.env.JWT_SECRET;

        try {
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const { EnvValidationError: FreshEnvValidationError } = require('../../config/envValidation');
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const serverMod = require('../../server');
            const listenSpy = jest
                .spyOn(serverMod.httpServer, 'listen')
                .mockImplementation(() => {
                    callOrder.push('httpServer.listen');
                    return serverMod.httpServer;
                });

            await expect(serverMod.bootstrap()).rejects.toThrow(FreshEnvValidationError);
            expect(callOrder).toEqual([]);
            expect(connectPostgresMock).not.toHaveBeenCalled();
            expect(verifyMigrationsMock).not.toHaveBeenCalled();
            expect(initSocketMock).not.toHaveBeenCalled();
            expect(listenSpy).not.toHaveBeenCalled();
        } finally {
            process.env.NODE_ENV = origNodeEnv;
            jest.restoreAllMocks();
        }
    });
});
