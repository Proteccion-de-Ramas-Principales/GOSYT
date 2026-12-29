import path from 'node:path';
import { DataTypes } from 'sequelize';
import sequelize from '../../config/dbPostgres';
import {
    createMigrator,
    getMigrationsGlob,
    MIGRATIONS_TABLE_NAME,
} from '../../migrations/runner';

jest.mock('../../config/dbPostgres', () => {
    const { DataTypes: RealDataTypes } = jest.requireActual('sequelize');
    const mockQueryInterface = {};
    const mockModel = {
        sync: jest.fn().mockResolvedValue(undefined),
        findAll: jest.fn().mockResolvedValue([]),
    };
    const fakeSequelize: any = {
        Sequelize: { DataTypes: RealDataTypes },
        getQueryInterface: jest.fn(() => mockQueryInterface),
        getDialect: jest.fn(() => 'postgres'),
        isDefined: jest.fn(() => true),
        model: jest.fn(() => mockModel),
        define: jest.fn(() => mockModel),
    };
    fakeSequelize.constructor = { DataTypes: RealDataTypes };
    return {
        __esModule: true,
        default: fakeSequelize,
    };
});

describe('Infraestructura de migraciones Umzug (A3.2.1)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('configura el nombre de tabla SequelizeMeta', () => {
        expect(MIGRATIONS_TABLE_NAME).toBe('SequelizeMeta');
        expect(DataTypes.STRING).toBeDefined();
    });

    it('resuelve rutas glob válidas tanto desde src/migrations como desde dist/migrations', () => {
        const [srcPattern, srcOpts] = getMigrationsGlob(path.join('/app/backend/src/migrations'));
        const [distPattern, distOpts] = getMigrationsGlob(path.join('/app/backend/dist/migrations'));

        expect(srcPattern).toContain(path.join('src', 'migrations', 'files', '*.{ts,js}'));
        expect(distPattern).toContain(path.join('dist', 'migrations', 'files', '*.{ts,js}'));
        expect(srcOpts.ignore).toContain('**/*.d.ts');
        expect(distOpts.ignore).toContain('**/*.test.{ts,js}');
    });

    it('crea el migrador reutilizando la instancia Sequelize existente sin ejecutar migraciones', async () => {
        const migrator = createMigrator(sequelize as any);

        expect(sequelize.getQueryInterface).toHaveBeenCalledTimes(1);
        const pending = await migrator.pending();
        expect(Array.isArray(pending)).toBe(true);
        expect(pending).toEqual([]);
    });
});
