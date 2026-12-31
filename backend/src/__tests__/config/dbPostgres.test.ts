import sequelize, {
    connectPostgres,
    getPostgresSyncOptions,
    shouldRunPostgresSync,
    shouldUsePostgresSsl,
} from '../../config/dbPostgres';

describe('Configuración PostgreSQL por entorno (dbPostgres.ts)', () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalDbSyncAlter = process.env.DB_SYNC_ALTER;

    afterEach(() => {
        jest.restoreAllMocks();
        process.env.NODE_ENV = originalNodeEnv;
        process.env.DB_SYNC_ALTER = originalDbSyncAlter;
    });

    it('habilita SSL para URLs públicas en producción y lo omite en redes internas/desarrollo', () => {
        expect(shouldUsePostgresSsl('postgresql://user:pass@roundhouse.proxy.rlwy.net:5432/railway', 'production')).toBe(true);
        expect(shouldUsePostgresSsl('postgresql://user:pass@postgres.railway.internal:5432/railway', 'production')).toBe(false);
        expect(shouldUsePostgresSsl('postgresql://user:pass@localhost:5432/gosyt_db', 'production')).toBe(false);
        expect(shouldUsePostgresSsl('postgresql://user:pass@roundhouse.proxy.rlwy.net:5432/railway', 'development')).toBe(false);
        expect(shouldUsePostgresSsl(undefined, 'production')).toBe(false);
    });

    it('habilita sync únicamente en development, dev y local e ignora DB_SYNC_ALTER=true en no locales', () => {
        expect(shouldRunPostgresSync('development')).toBe(true);
        expect(shouldRunPostgresSync('dev')).toBe(true);
        expect(shouldRunPostgresSync('local')).toBe(true);
        expect(shouldRunPostgresSync('staging')).toBe(false);
        expect(shouldRunPostgresSync('production')).toBe(false);
        expect(shouldRunPostgresSync('')).toBe(false);
        expect(shouldRunPostgresSync(undefined)).toBe(false);

        expect(getPostgresSyncOptions('development')).toEqual({ alter: true });
        expect(getPostgresSyncOptions('staging')).toEqual({ alter: false });
        expect(getPostgresSyncOptions('production')).toEqual({ alter: false });
    });

    it.each(['development', 'dev', 'local'])(
        'connectPostgres() en %s ejecuta authenticate() y sync({ alter: true })',
        async (envName) => {
            process.env.NODE_ENV = envName;
            const authSpy = jest.spyOn(sequelize, 'authenticate').mockResolvedValue(undefined);
            const syncSpy = jest.spyOn(sequelize, 'sync').mockResolvedValue(sequelize);

            await connectPostgres();

            expect(authSpy).toHaveBeenCalledTimes(1);
            expect(syncSpy).toHaveBeenCalledTimes(1);
            expect(syncSpy).toHaveBeenCalledWith({ alter: true });
        }
    );

    it.each(['staging', 'production', '', undefined] as Array<string | undefined>)(
        'connectPostgres() en %s ejecuta authenticate() y NO invoca sync() incluso con DB_SYNC_ALTER=true',
        async (envName) => {
            if (envName === undefined) {
                delete process.env.NODE_ENV;
            } else {
                process.env.NODE_ENV = envName;
            }
            process.env.DB_SYNC_ALTER = 'true';

            const authSpy = jest.spyOn(sequelize, 'authenticate').mockResolvedValue(undefined);
            const syncSpy = jest.spyOn(sequelize, 'sync').mockResolvedValue(sequelize);

            await connectPostgres();

            expect(authSpy).toHaveBeenCalledTimes(1);
            expect(syncSpy).not.toHaveBeenCalled();
        }
    );

    it('propaga el error si authenticate() falla y no llama a sync()', async () => {
        process.env.NODE_ENV = 'development';
        const authSpy = jest.spyOn(sequelize, 'authenticate').mockRejectedValue(new Error('DB unreachable'));
        const syncSpy = jest.spyOn(sequelize, 'sync').mockResolvedValue(sequelize);

        await expect(connectPostgres()).rejects.toThrow('DB unreachable');
        expect(authSpy).toHaveBeenCalledTimes(1);
        expect(syncSpy).not.toHaveBeenCalled();
    });
});
