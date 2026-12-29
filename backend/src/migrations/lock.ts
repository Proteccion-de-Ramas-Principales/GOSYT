import type { Sequelize } from 'sequelize-typescript';

export const MIGRATION_ADVISORY_LOCK_KEY = 948271635;

export class MigrationLockError extends Error {
    constructor(message = 'Otro proceso mantiene el bloqueo de migraciones en PostgreSQL. Abortando de forma segura.') {
        super(message);
        this.name = 'MigrationLockError';
    }
}

interface PostgresLockConnection {
    query: (
        sql: string,
        values?: unknown[]
    ) => Promise<{ rows?: Array<{ acquired?: boolean; unlocked?: boolean }> }>;
}

interface ConnectionManagerLike {
    getConnection: (options: { type: 'write' | 'read' }) => Promise<PostgresLockConnection>;
    releaseConnection: (connection: PostgresLockConnection) => Promise<void> | void;
}

/**
 * Adquiere un Advisory Lock de sesión en PostgreSQL sobre una conexión física dedicada
 * antes de que Umzug consulte SequelizeMeta o ejecute up()/down().
 * Garantiza liberación y devolución de la conexión en finally incluso ante errores.
 */
export async function withMigrationAdvisoryLock<T>(
    sequelizeInstance: Sequelize,
    fn: () => Promise<T>,
    lockKey: number = MIGRATION_ADVISORY_LOCK_KEY
): Promise<T> {
    const connManager = (sequelizeInstance as unknown as { connectionManager: ConnectionManagerLike }).connectionManager;
    const lockConn = await connManager.getConnection({ type: 'write' });
    let lockAcquired = false;

    try {
        const result = await lockConn.query(
            'SELECT pg_try_advisory_lock($1) AS acquired',
            [lockKey]
        );
        lockAcquired = Boolean(result?.rows?.[0]?.acquired);

        if (!lockAcquired) {
            throw new MigrationLockError();
        }

        return await fn();
    } finally {
        if (lockAcquired) {
            try {
                await lockConn.query('SELECT pg_advisory_unlock($1) AS unlocked', [lockKey]);
            } catch (unlockError) {
                console.error(
                    '⚠️ Error liberando advisory lock de migraciones:',
                    unlockError instanceof Error ? unlockError.message : 'Error desconocido'
                );
            }
        }
        await connManager.releaseConnection(lockConn);
    }
}
