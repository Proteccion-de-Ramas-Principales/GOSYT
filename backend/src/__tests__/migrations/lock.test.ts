import { Sequelize } from 'sequelize';
import {
    MIGRATION_ADVISORY_LOCK_KEY,
    MigrationLockError,
    withMigrationAdvisoryLock,
} from '../../migrations/lock';

describe('Advisory Lock de migraciones (Unitario con mocks)', () => {
    it('adquiere el lock antes de ejecutar la función y lo libera sobre la misma conexión al terminar', async () => {
        const callOrder: string[] = [];
        const lockConn = {
            query: jest.fn(async (sql: string) => {
                if (sql.includes('pg_try_advisory_lock')) {
                    callOrder.push('lock');
                    return { rows: [{ acquired: true }] };
                }
                if (sql.includes('pg_advisory_unlock')) {
                    callOrder.push('unlock');
                    return { rows: [{ unlocked: true }] };
                }
                return { rows: [] };
            }),
        };

        const fakeSequelize: any = {
            connectionManager: {
                getConnection: jest.fn(async () => lockConn),
                releaseConnection: jest.fn(async (conn: any) => {
                    expect(conn).toBe(lockConn);
                    callOrder.push('release');
                }),
            },
        };

        const result = await withMigrationAdvisoryLock(fakeSequelize, async () => {
            callOrder.push('migrate');
            return 'ok';
        });

        expect(result).toBe('ok');
        expect(callOrder).toEqual(['lock', 'migrate', 'unlock', 'release']);
        expect(lockConn.query).toHaveBeenCalledWith(
            'SELECT pg_try_advisory_lock($1) AS acquired',
            [MIGRATION_ADVISORY_LOCK_KEY]
        );
        expect(lockConn.query).toHaveBeenCalledWith(
            'SELECT pg_advisory_unlock($1) AS unlocked',
            [MIGRATION_ADVISORY_LOCK_KEY]
        );
    });

    it('aborta con MigrationLockError sin ejecutar la función si otro proceso tiene el lock', async () => {
        const lockConn = {
            query: jest.fn(async () => ({ rows: [{ acquired: false }] })),
        };
        const releaseConnection = jest.fn();
        const fakeSequelize: any = {
            connectionManager: {
                getConnection: jest.fn(async () => lockConn),
                releaseConnection,
            },
        };
        const migrateFn = jest.fn();

        await expect(withMigrationAdvisoryLock(fakeSequelize, migrateFn)).rejects.toThrow(MigrationLockError);

        expect(migrateFn).not.toHaveBeenCalled();
        expect(lockConn.query).toHaveBeenCalledTimes(1);
        expect(releaseConnection).toHaveBeenCalledWith(lockConn);
    });

    it('libera el lock y devuelve la conexión en finally incluso cuando la migración falla', async () => {
        const callOrder: string[] = [];
        const lockConn = {
            query: jest.fn(async (sql: string) => {
                if (sql.includes('pg_try_advisory_lock')) {
                    callOrder.push('lock');
                    return { rows: [{ acquired: true }] };
                }
                if (sql.includes('pg_advisory_unlock')) {
                    callOrder.push('unlock');
                    return { rows: [{ unlocked: true }] };
                }
                return { rows: [] };
            }),
        };
        const fakeSequelize: any = {
            connectionManager: {
                getConnection: jest.fn(async () => lockConn),
                releaseConnection: jest.fn(async () => {
                    callOrder.push('release');
                }),
            },
        };

        await expect(
            withMigrationAdvisoryLock(fakeSequelize, async () => {
                callOrder.push('migrate_fail');
                throw new Error('Fallo simulado de migración');
            })
        ).rejects.toThrow('Fallo simulado de migración');

        expect(callOrder).toEqual(['lock', 'migrate_fail', 'unlock', 'release']);
    });
});

/**
 * Prueba real de concurrencia con dos conexiones PostgreSQL independientes (solo si TEST_DATABASE_URL está definida).
 */
const testDbUrl = process.env.TEST_DATABASE_URL;
const describePgReal = testDbUrl ? describe : describe.skip;

describePgReal('Advisory Lock de migraciones — Concurrencia real PostgreSQL (TEST_DATABASE_URL)', () => {
    it('impide ejecución simultánea entre dos conexiones independientes y no deja locks retenidos', async () => {
        const seq1 = new Sequelize(testDbUrl!, {
            dialect: 'postgres',
            logging: false,
            pool: { max: 3, min: 0, acquire: 10000, idle: 10000 },
        });
        const seq2 = new Sequelize(testDbUrl!, {
            dialect: 'postgres',
            logging: false,
            pool: { max: 3, min: 0, acquire: 10000, idle: 10000 },
        });

        try {
            await seq1.authenticate();
            await seq2.authenticate();

            let releaseFirst!: () => void;
            const firstLockReady = new Promise<void>((resolve) => {
                // Se resuelve apenas la primera conexión entra al bloque protegido
                setImmediate(resolve);
            });
            const holdFirst = new Promise<void>((resolve) => {
                releaseFirst = resolve;
            });

            const p1 = withMigrationAdvisoryLock(seq1 as any, async () => {
                await firstLockReady;
                await holdFirst;
                return 'done-1';
            });

            // Esperar un tick para asegurar que seq1 ya adquirió el lock en PostgreSQL
            await new Promise((r) => setTimeout(r, 150));

            await expect(
                withMigrationAdvisoryLock(seq2 as any, async () => 'should-not-run')
            ).rejects.toThrow(MigrationLockError);

            releaseFirst();
            await expect(p1).resolves.toBe('done-1');

            // Verificar que no quedan advisory locks retenidos en PostgreSQL
            const [locks] = (await seq1.query(
                `SELECT COUNT(*)::int AS total FROM pg_locks WHERE locktype = 'advisory' AND objid = :key`,
                { replacements: { key: MIGRATION_ADVISORY_LOCK_KEY } }
            )) as [Array<{ total: number }>, unknown];
            expect(locks[0].total).toBe(0);

            // Ahora seq2 sí debe poder adquirir el lock limpiamente
            const res2 = await withMigrationAdvisoryLock(seq2 as any, async () => 'done-2');
            expect(res2).toBe('done-2');
        } finally {
            await seq1.close();
            await seq2.close();
        }
    });
});
