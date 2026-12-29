import path from 'node:path';
import { Umzug, SequelizeStorage, type UmzugStorage } from 'umzug';
import type { QueryInterface } from 'sequelize';
import type { Sequelize } from 'sequelize-typescript';
import sequelize from '../config/dbPostgres';

export const MIGRATIONS_TABLE_NAME = 'SequelizeMeta';

/**
 * Normaliza el nombre de una migración eliminando la extensión .ts o .js
 * para mantener compatibilidad entre desarrollo (src/*.ts) y producción (dist/*.js).
 */
export const normalizeMigrationName = (name: string): string =>
    path.basename(name).replace(/\.(ts|js)$/i, '');

/**
 * Resuelve el patrón glob de migraciones relativo a __dirname:
 * - En desarrollo (ts-node): backend/src/migrations/files/*.{ts,js}
 * - En producción (compilado): backend/dist/migrations/files/*.{ts,js}
 */
export const getMigrationsGlob = (
    baseDir: string = __dirname
): [string, { ignore: string[] }] => {
    // fast-glob requiere separadores POSIX (/) incluso en Windows
    const pattern = path.join(baseDir, 'files', '*.{ts,js}').replace(/\\/g, '/');
    return [
        pattern,
        {
            ignore: ['**/*.d.ts', '**/*.test.{ts,js}', '**/*.spec.{ts,js}'],
        },
    ];
};

export const createCompatibleStorage = (
    sequelizeInstance: Sequelize,
    tableName: string = MIGRATIONS_TABLE_NAME
): UmzugStorage<QueryInterface> => {
    const baseStorage = new SequelizeStorage({
        sequelize: sequelizeInstance,
        tableName,
    });

    return {
        async executed() {
            const executed = await baseStorage.executed();
            return executed.map(normalizeMigrationName);
        },
        async logMigration(meta) {
            await baseStorage.logMigration({
                ...meta,
                name: normalizeMigrationName(meta.name),
            });
        },
        async unlogMigration(meta) {
            const canonical = normalizeMigrationName(meta.name);
            await baseStorage.unlogMigration({
                ...meta,
                name: canonical,
            });
            await baseStorage.unlogMigration({
                ...meta,
                name: `${canonical}.ts`,
            });
            await baseStorage.unlogMigration({
                ...meta,
                name: `${canonical}.js`,
            });
        },
    };
};

export const createMigrator = (
    sequelizeInstance: Sequelize = sequelize,
    baseDir: string = __dirname
) => {
    return new Umzug<QueryInterface>({
        migrations: {
            glob: getMigrationsGlob(baseDir),
            resolve: ({ name, path: migrationPath }) => {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const migration = require(migrationPath!);
                return {
                    name: normalizeMigrationName(name),
                    up: async (params) => migration.up(params),
                    down: migration.down
                        ? async (params) => migration.down(params)
                        : undefined,
                };
            },
        },
        context: sequelizeInstance.getQueryInterface(),
        storage: createCompatibleStorage(sequelizeInstance, MIGRATIONS_TABLE_NAME),
        logger: undefined,
    });
};

export const migrator = createMigrator();
export type AppMigration = typeof migrator._types.migration;
