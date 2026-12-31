import path from 'node:path';
import { DataTypes } from 'sequelize';
import sequelize from '../../config/dbPostgres';
import {
    createCompatibleStorage,
    createMigrator,
    getMigrationsGlob,
    MIGRATIONS_TABLE_NAME,
    normalizeMigrationName,
} from '../../migrations/runner';

jest.mock('../../config/dbPostgres', () => {
    const { DataTypes: RealDataTypes } = jest.requireActual('sequelize');
    const mockQueryInterface = {};
    const mockModel = {
        sync: jest.fn().mockResolvedValue(undefined),
        findAll: jest.fn().mockResolvedValue([]),
        create: jest.fn().mockResolvedValue(undefined),
        destroy: jest.fn().mockResolvedValue(1),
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

    it('normaliza nombres de migración entre .ts y .js al identificador canónico sin extensión', () => {
        expect(normalizeMigrationName('0001_baseline.ts')).toBe('0001_baseline');
        expect(normalizeMigrationName('0001_baseline.js')).toBe('0001_baseline');
        expect(normalizeMigrationName('0001_baseline')).toBe('0001_baseline');
    });

    it('resuelve rutas glob válidas tanto desde src/migrations como desde dist/migrations', () => {
        const [srcPattern, srcOpts] = getMigrationsGlob(path.join('/app/backend/src/migrations'));
        const [distPattern, distOpts] = getMigrationsGlob(path.join('/app/backend/dist/migrations'));

        expect(srcPattern).toContain('src/migrations/files/*.{ts,js}');
        expect(distPattern).toContain('dist/migrations/files/*.{ts,js}');
        expect(srcOpts.ignore).toContain('**/*.d.ts');
        expect(distOpts.ignore).toContain('**/*.test.{ts,js}');
    });

    it('reconoce registros existentes con extensión .ts o .js en SequelizeMeta como equivalentes', async () => {
        const mockModel = (sequelize as any).model();
        mockModel.findAll.mockResolvedValueOnce([
            { name: '0001_baseline.ts' },
            { name: '0002_extra.js' },
        ]);

        const storage = createCompatibleStorage(sequelize as any);
        const executed = await storage.executed({ context: {} as any });

        expect(executed).toEqual(['0001_baseline', '0002_extra']);
    });

    it('normaliza también unlogMigration() para eliminar el registro canónico o legacy (.ts/.js)', async () => {
        const mockModel = (sequelize as any).model();
        const storage = createCompatibleStorage(sequelize as any);

        await storage.unlogMigration({ name: '0002_extra.ts', context: {} as any });

        expect(mockModel.destroy).toHaveBeenCalledWith({
            where: { name: '0002_extra' },
        });
        expect(mockModel.destroy).toHaveBeenCalledWith({
            where: { name: '0002_extra.ts' },
        });
        expect(mockModel.destroy).toHaveBeenCalledWith({
            where: { name: '0002_extra.js' },
        });
    });

    it('crea el migrador reutilizando la instancia Sequelize existente y resuelve nombres sin extensión', async () => {
        const mockModel = (sequelize as any).model();
        mockModel.findAll.mockResolvedValueOnce([{ name: '0001_baseline.js' }]);

        const migrator = createMigrator(sequelize as any, path.resolve(__dirname, '../../migrations'));

        expect(sequelize.getQueryInterface).toHaveBeenCalledTimes(1);
        const pending = await migrator.pending();
        expect(pending).toEqual([]);
    });

    it('reporta 0001_baseline sin extensión cuando SequelizeMeta está vacío', async () => {
        const mockModel = (sequelize as any).model();
        mockModel.findAll.mockResolvedValueOnce([]);

        const migrator = createMigrator(sequelize as any, path.resolve(__dirname, '../../migrations'));
        const pending = await migrator.pending();

        expect(pending.map((m) => m.name)).toEqual(['0001_baseline']);
    });
});
