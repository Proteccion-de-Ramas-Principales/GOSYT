import path from 'node:path';
import {
    MigrationStartupError,
    verifyMigrationsOnStartup,
} from '../../migrations/startupCheck';
import { createMigrator } from '../../migrations/runner';

describe('Verificación de migraciones en arranque (Bloque 3 - A3.2.4)', () => {
    const createMockSequelize = (tableExists: boolean | Error, executedNames: string[] = []) => {
        const mockModel = {
            sync: jest.fn().mockResolvedValue(undefined),
            findAll: jest.fn().mockResolvedValue(executedNames.map((name) => ({ name }))),
        };

        const query =
            tableExists instanceof Error
                ? jest.fn().mockRejectedValue(tableExists)
                : jest.fn().mockResolvedValue([{ exists: tableExists }]);

        const seq: any = {
            query,
            getQueryInterface: jest.fn(() => ({})),
            getDialect: jest.fn(() => 'postgres'),
            isDefined: jest.fn(() => true),
            model: jest.fn(() => mockModel),
            define: jest.fn(() => mockModel),
            constructor: { DataTypes: {} },
        };

        return { seq, mockModel };
    };

    it('en development no exige SequelizeMeta ni bloquea el arranque', async () => {
        const { seq } = createMockSequelize(false);
        const migratorInstance = {
            pending: jest.fn(),
        };

        const result = await verifyMigrationsOnStartup({
            sequelizeInstance: seq,
            migratorInstance,
            nodeEnv: 'development',
        });

        expect(result).toEqual({ checked: false, pending: [] });
        expect(seq.query).not.toHaveBeenCalled();
        expect(migratorInstance.pending).not.toHaveBeenCalled();
    });

    it('falla sin crear SequelizeMeta ni llamar a migrator.pending() cuando SequelizeMeta no existe en production', async () => {
        const { seq, mockModel } = createMockSequelize(false);
        const migratorInstance = {
            pending: jest.fn(),
        };

        await expect(
            verifyMigrationsOnStartup({
                sequelizeInstance: seq,
                migratorInstance,
                nodeEnv: 'production',
            })
        ).rejects.toThrow(MigrationStartupError);

        expect(seq.query).toHaveBeenCalledTimes(1);
        expect(migratorInstance.pending).not.toHaveBeenCalled();
        expect(mockModel.sync).not.toHaveBeenCalled();
    });

    it('propaga error si falla la consulta de solo lectura a SequelizeMeta', async () => {
        const { seq } = createMockSequelize(new Error('ETIMEDOUT querying information_schema'));
        const migratorInstance = {
            pending: jest.fn(),
        };

        await expect(
            verifyMigrationsOnStartup({
                sequelizeInstance: seq,
                migratorInstance,
                nodeEnv: 'staging',
            })
        ).rejects.toThrow('ETIMEDOUT querying information_schema');

        expect(migratorInstance.pending).not.toHaveBeenCalled();
    });

    it('propaga error si falla migrator.pending()', async () => {
        const { seq } = createMockSequelize(true);
        const migratorInstance = {
            pending: jest.fn().mockRejectedValue(new Error('Error leyendo SequelizeMeta')),
        };

        await expect(
            verifyMigrationsOnStartup({
                sequelizeInstance: seq,
                migratorInstance,
                nodeEnv: 'production',
            })
        ).rejects.toThrow('Error leyendo SequelizeMeta');
    });

    it('aborta el arranque e informa todos los nombres cuando hay una o varias migraciones pendientes', async () => {
        const { seq } = createMockSequelize(true);
        const upSpy = jest.fn();
        const downSpy = jest.fn();
        const migratorInstance: any = {
            pending: jest.fn().mockResolvedValue([
                { name: '0001_baseline' },
                { name: '0002_add_index' },
            ]),
            up: upSpy,
            down: downSpy,
        };

        let captured: any;
        try {
            await verifyMigrationsOnStartup({
                sequelizeInstance: seq,
                migratorInstance,
                nodeEnv: 'production',
            });
        } catch (err) {
            captured = err;
        }

        expect(captured).toBeInstanceOf(MigrationStartupError);
        expect(captured.message).toContain('0001_baseline');
        expect(captured.message).toContain('0002_add_index');
        expect(captured.pendingMigrations).toEqual(['0001_baseline', '0002_add_index']);
        expect(upSpy).not.toHaveBeenCalled();
        expect(downSpy).not.toHaveBeenCalled();
    });

    it('permite continuar cuando SequelizeMeta existe y no hay migraciones pendientes', async () => {
        const { seq } = createMockSequelize(true);
        const migratorInstance = {
            pending: jest.fn().mockResolvedValue([]),
        };

        const result = await verifyMigrationsOnStartup({
            sequelizeInstance: seq,
            migratorInstance,
            nodeEnv: 'production',
        });

        expect(result).toEqual({ checked: true, pending: [] });
        expect(migratorInstance.pending).toHaveBeenCalledTimes(1);
    });

    it('mantiene compatibilidad de nombres entre desarrollo (.ts) y producción (.js) en SequelizeMeta', async () => {
        const { seq } = createMockSequelize(true, ['0001_baseline.ts']);
        const realMigrator = createMigrator(seq, path.resolve(__dirname, '../../migrations'));

        const result = await verifyMigrationsOnStartup({
            sequelizeInstance: seq,
            migratorInstance: realMigrator,
            nodeEnv: 'production',
        });

        expect(result).toEqual({ checked: true, pending: [] });
    });
});

describe('Arranque seguro en server.ts (bootstrap)', () => {
    const noopRouter = (_req: any, _res: any, next: any) => next?.();
    const noopMiddleware = (_req: any, _res: any, next: any) => next();

    const loadServerWithMocks = (overrides: {
        isDev: boolean;
        connectError?: Error;
        verifyError?: Error;
        seedPlansError?: Error;
    }) => {
        jest.resetModules();
        const callOrder: string[] = [];

        const connectPostgresMock = jest.fn(async () => {
            callOrder.push('connectPostgres');
            if (overrides.connectError) throw overrides.connectError;
        });

        const verifyMigrationsMock = jest.fn(async () => {
            callOrder.push('verifyMigrationsOnStartup');
            if (overrides.verifyError) throw overrides.verifyError;
            return { checked: !overrides.isDev, pending: [] };
        });

        const seedPlansMock = jest.fn(async () => {
            callOrder.push('seedPlans');
            if (overrides.seedPlansError) throw overrides.seedPlansError;
        });

        const seedDemoMock = jest.fn(async () => {
            callOrder.push('seedDemoData');
        });

        const initSocketServerMock = jest.fn(() => {
            callOrder.push('initSocketServer');
        });

        jest.doMock('../../routes/subscription.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/lead.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/auth.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/payment.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/user.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/workOrder.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/notification.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/superAdmin.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/feedback.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../routes/health.routes', () => ({ __esModule: true, default: noopRouter }));
        jest.doMock('../../middlewares/security', () => ({
            helmetMiddleware: noopMiddleware,
            authLimiter: noopMiddleware,
            refreshLimiter: noopMiddleware,
            leadsLimiter: noopMiddleware,
        }));
        jest.doMock('../../config/cors', () => ({
            corsOriginValidator: jest.fn((_origin: any, cb: any) => cb(null, true)),
        }));

        jest.doMock('../../config/dbClient', () => ({
            __esModule: true,
            default: { cerrandoBD: jest.fn().mockResolvedValue(undefined) },
        }));

        jest.doMock('../../config/envValidation', () => ({
            validateEnvironmentOnStartup: jest.fn(() => ({
                nodeEnv: overrides.isDev ? 'development' : 'production',
                isLocalDev: overrides.isDev,
                warnings: [],
                enabledModules: { stripe: false, cloudinary: false, resend: false },
            })),
        }));

        jest.doMock('../../config/dbPostgres', () => ({
            __esModule: true,
            default: { close: jest.fn().mockResolvedValue(undefined) },
            connectPostgres: connectPostgresMock,
            shouldRunPostgresSync: jest.fn(() => overrides.isDev),
        }));

        jest.doMock('../../migrations/startupCheck', () => ({
            verifyMigrationsOnStartup: verifyMigrationsMock,
        }));

        jest.doMock('../../seeds/plans.seed', () => ({
            seedPlans: seedPlansMock,
        }));

        jest.doMock('../../seeds/demo.seed', () => ({
            seedDemoData: seedDemoMock,
            shouldRunDemoSeed: jest.fn(() => overrides.isDev),
        }));

        jest.doMock('../../sockets/socketServer', () => ({
            initSocketServer: initSocketServerMock,
        }));

        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const serverMod = require('../../server');
        const listenSpy = jest
            .spyOn(serverMod.httpServer, 'listen')
            .mockImplementation((..._args: any[]) => {
                callOrder.push('httpServer.listen');
                serverMod.httpServer.emit('listening');
                return serverMod.httpServer;
            });

        return {
            bootstrap: serverMod.bootstrap as () => Promise<void>,
            listenSpy,
            initSocketServerMock,
            verifyMigrationsMock,
            callOrder,
        };
    };

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('no llama a httpServer.listen() cuando PostgreSQL no está disponible en producción', async () => {
        const { bootstrap, listenSpy, initSocketServerMock, verifyMigrationsMock } = loadServerWithMocks({
            isDev: false,
            connectError: new Error('ECONNREFUSED PostgreSQL'),
        });

        await expect(bootstrap()).rejects.toThrow('ECONNREFUSED PostgreSQL');
        expect(verifyMigrationsMock).not.toHaveBeenCalled();
        expect(initSocketServerMock).not.toHaveBeenCalled();
        expect(listenSpy).not.toHaveBeenCalled();
    });

    it('no llama a httpServer.listen() cuando existen migraciones pendientes o falta SequelizeMeta', async () => {
        const { bootstrap, listenSpy, initSocketServerMock } = loadServerWithMocks({
            isDev: false,
            verifyError: new MigrationStartupError('Pendiente: 0001_baseline', ['0001_baseline']),
        });

        await expect(bootstrap()).rejects.toThrow('Pendiente: 0001_baseline');
        expect(initSocketServerMock).not.toHaveBeenCalled();
        expect(listenSpy).not.toHaveBeenCalled();
    });

    it('ejecuta la secuencia exacta en producción antes de escuchar', async () => {
        const { bootstrap, callOrder } = loadServerWithMocks({
            isDev: false,
        });

        await bootstrap();

        expect(callOrder).toEqual([
            'connectPostgres',
            'verifyMigrationsOnStartup',
            'seedPlans',
            'initSocketServer',
            'httpServer.listen',
        ]);
    });

    it('conserva tolerancia en desarrollo si PostgreSQL no está disponible', async () => {
        const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const { bootstrap, listenSpy, callOrder } = loadServerWithMocks({
            isDev: true,
            connectError: new Error('PG local apagado'),
        });

        await expect(bootstrap()).resolves.toBeUndefined();
        expect(listenSpy).toHaveBeenCalledTimes(1);
        expect(callOrder).toEqual([
            'connectPostgres',
            'initSocketServer',
            'httpServer.listen',
        ]);
        warnSpy.mockRestore();
    });
});
