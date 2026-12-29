import path from 'node:path';
import { Umzug, SequelizeStorage } from 'umzug';
import type { QueryInterface } from 'sequelize';
import type { Sequelize } from 'sequelize-typescript';
import sequelize from '../config/dbPostgres';

export const MIGRATIONS_TABLE_NAME = 'SequelizeMeta';

/**
 * Resuelve el patrón glob de migraciones relativo a __dirname:
 * - En desarrollo (ts-node): backend/src/migrations/files/*.{ts,js}
 * - En producción (compilado): backend/dist/migrations/files/*.{ts,js}
 */
export const getMigrationsGlob = (
    baseDir: string = __dirname
): [string, { ignore: string[] }] => {
    const pattern = path.join(baseDir, 'files', '*.{ts,js}');
    return [
        pattern,
        {
            ignore: ['**/*.d.ts', '**/*.test.{ts,js}', '**/*.spec.{ts,js}'],
        },
    ];
};

export const createMigrator = (
    sequelizeInstance: Sequelize = sequelize,
    baseDir: string = __dirname
) => {
    return new Umzug<QueryInterface>({
        migrations: {
            glob: getMigrationsGlob(baseDir),
        },
        context: sequelizeInstance.getQueryInterface(),
        storage: new SequelizeStorage({
            sequelize: sequelizeInstance,
            tableName: MIGRATIONS_TABLE_NAME,
        }),
        logger: undefined,
    });
};

export const migrator = createMigrator();
export type AppMigration = typeof migrator._types.migration;
