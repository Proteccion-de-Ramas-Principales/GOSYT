import { QueryTypes } from 'sequelize';
import type { Sequelize } from 'sequelize-typescript';
import sequelize, { shouldRunPostgresSync } from '../config/dbPostgres';
import { createMigrator, migrator, MIGRATIONS_TABLE_NAME } from './runner';

export class MigrationStartupError extends Error {
    public readonly pendingMigrations: string[];

    constructor(message: string, pendingMigrations: string[] = []) {
        super(message);
        this.name = 'MigrationStartupError';
        this.pendingMigrations = pendingMigrations;
    }
}

export interface StartupMigrationCheckResult {
    checked: boolean;
    pending: string[];
}

export interface VerifyMigrationsOptions {
    sequelizeInstance?: Sequelize;
    migratorInstance?: Pick<ReturnType<typeof createMigrator>, 'pending'>;
    nodeEnv?: string;
    tableName?: string;
}

/**
 * Comprueba en solo lectura si la tabla de control de Umzug existe en el esquema actual.
 * Nunca crea ni modifica tablas.
 */
export const checkMigrationsTableExists = async (
    sequelizeInstance: Sequelize,
    tableName: string = MIGRATIONS_TABLE_NAME
): Promise<boolean> => {
    const rows = (await sequelizeInstance.query(
        `SELECT EXISTS (
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = current_schema()
              AND table_name = :tableName
        ) AS "exists"`,
        {
            replacements: { tableName },
            type: QueryTypes.SELECT,
        }
    )) as Array<{ exists?: boolean | string | number }>;

    const rawValue = rows?.[0]?.exists;
    return rawValue === true || rawValue === 't' || rawValue === 'true' || rawValue === 1;
};

/**
 * Verifica en solo lectura que PostgreSQL tenga aplicada la tabla SequelizeMeta
 * y no existan migraciones pendientes antes de iniciar Express en staging/producción.
 * En desarrollo local (development/dev/local) omite el bloqueo para conservar sync().
 */
export const verifyMigrationsOnStartup = async (
    options: VerifyMigrationsOptions = {}
): Promise<StartupMigrationCheckResult> => {
    const nodeEnv = options.nodeEnv ?? process.env.NODE_ENV;

    if (shouldRunPostgresSync(nodeEnv)) {
        return {
            checked: false,
            pending: [],
        };
    }

    const sequelizeInstance = options.sequelizeInstance ?? sequelize;
    const tableName = options.tableName ?? MIGRATIONS_TABLE_NAME;

    const tableExists = await checkMigrationsTableExists(sequelizeInstance, tableName);
    if (!tableExists) {
        throw new MigrationStartupError(
            `La tabla de control "${tableName}" no existe en PostgreSQL. Ejecuta las migraciones pendientes antes de iniciar el servidor.`
        );
    }

    const targetMigrator =
        options.migratorInstance ??
        (options.sequelizeInstance ? createMigrator(options.sequelizeInstance) : migrator);

    const pendingMigrations = await targetMigrator.pending();
    const pendingNames = pendingMigrations.map((migration) => migration.name);

    if (pendingNames.length > 0) {
        throw new MigrationStartupError(
            `Existen ${pendingNames.length} migración(es) pendiente(s) en PostgreSQL: ${pendingNames.join(', ')}. Ejecuta las migraciones antes de iniciar el servidor.`,
            pendingNames
        );
    }

    return {
        checked: true,
        pending: [],
    };
};
