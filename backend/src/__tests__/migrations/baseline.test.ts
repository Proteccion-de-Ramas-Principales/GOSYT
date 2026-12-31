import { DataTypes, Sequelize } from 'sequelize';
import { Umzug, SequelizeStorage } from 'umzug';
import {
    BASELINE_TABLES,
    EXPECTED_ENUMS,
    EXPECTED_SCHEMA,
    validateBaselineSchema,
} from '../../migrations/baselineSchema';
import { down, up } from '../../migrations/files/0001_baseline';

/**
 * Construye un QueryInterface simulado para verificar los 8 escenarios del baseline
 * sin tocar la base de datos de producción ni desarrollo.
 */
const buildMockQueryInterface = (options: {
    tables: string[];
    omitColumn?: { table: string; column: string };
    overrideType?: { table: string; column: string; type: string };
    omitFk?: { table: string; column: string };
    omitIndex?: { table: string; column: string };
    enumExtras?: Record<string, string[]>;
    failOnCreateTable?: string;
}) => {
    const createdTables: string[] = [];
    const createdIndexes: string[] = [];
    let rolledBack = false;
    let committed = false;

    const qi: any = {
        sequelize: {
            getDialect: () => 'postgres',
            transaction: async (cb: (tx: any) => Promise<void>) => {
                const tx = { id: 'tx-mock' };
                try {
                    await cb(tx);
                    committed = true;
                } catch (err) {
                    rolledBack = true;
                    throw err;
                }
            },
            query: jest.fn(async () => {
                const rows: Array<{ enum_name: string; enum_value: string }> = [];
                for (const spec of EXPECTED_ENUMS) {
                    const enumName = `enum_${spec.table}_${spec.column}`;
                    for (const val of spec.requiredValues) {
                        rows.push({ enum_name: enumName, enum_value: val });
                    }
                    const extras = options.enumExtras?.[enumName] || [];
                    for (const extra of extras) {
                        rows.push({ enum_name: enumName, enum_value: extra });
                    }
                }
                return [rows, {}];
            }),
        },
        showAllTables: jest.fn(async () => options.tables),
        describeTable: jest.fn(async (tableName: string) => {
            const spec = EXPECTED_SCHEMA.find((s) => s.table === tableName);
            const result: Record<string, any> = {};
            for (const col of spec?.columns || []) {
                if (options.omitColumn?.table === tableName && options.omitColumn.column === col.name) {
                    continue;
                }
                let typeStr = col.acceptedTypes[0];
                if (options.overrideType?.table === tableName && options.overrideType.column === col.name) {
                    typeStr = options.overrideType.type;
                }
                result[col.name] = {
                    type: typeStr,
                    allowNull: col.allowNull ?? true,
                    primaryKey: Boolean(col.primaryKey),
                };
            }
            return result;
        }),
        getForeignKeyReferencesForTable: jest.fn(async (tableName: string) => {
            const spec = EXPECTED_SCHEMA.find((s) => s.table === tableName);
            return (spec?.foreignKeys || [])
                .filter((fk) => !(options.omitFk?.table === tableName && options.omitFk.column === fk.column))
                .map((fk) => ({
                    columnName: fk.column,
                    referencedTableName: fk.referencedTable,
                    referencedColumnName: fk.referencedColumn,
                }));
        }),
        showIndex: jest.fn(async (tableName: string) => {
            const spec = EXPECTED_SCHEMA.find((s) => s.table === tableName);
            const list: any[] = [];
            for (const cols of spec?.indexes || []) {
                if (options.omitIndex?.table === tableName && cols.includes(options.omitIndex.column)) {
                    continue;
                }
                list.push({ unique: false, fields: cols.map((c) => ({ attribute: c })) });
            }
            for (const uCol of spec?.uniqueColumns || []) {
                list.push({ unique: true, fields: [{ attribute: uCol }] });
            }
            return list;
        }),
        createTable: jest.fn(async (tableName: string) => {
            if (options.failOnCreateTable === tableName) {
                throw new Error(`Fallo simulado creando ${tableName}`);
            }
            createdTables.push(tableName);
        }),
        addIndex: jest.fn(async (tableName: string, cols: string[]) => {
            createdIndexes.push(`${tableName}:${cols.join(',')}`);
        }),
    };

    return {
        qi,
        getMeta: () => ({ createdTables, createdIndexes, rolledBack, committed }),
    };
};

describe('0001_baseline — Validación lógica y transaccional (Mocks aislados)', () => {
    it('Escenario 1: Base vacía crea las 9 tablas en orden topológico e índices dentro de transacción', async () => {
        const { qi, getMeta } = buildMockQueryInterface({ tables: [] });

        await up({ context: qi });

        const meta = getMeta();
        expect(meta.committed).toBe(true);
        expect(meta.rolledBack).toBe(false);
        expect(meta.createdTables).toEqual([...BASELINE_TABLES]);
        expect(meta.createdIndexes.length).toBeGreaterThanOrEqual(5);
    });

    it('Rollback ante fallo durante creación de tablas en base vacía', async () => {
        const { qi, getMeta } = buildMockQueryInterface({
            tables: [],
            failOnCreateTable: 'work_orders',
        });

        await expect(up({ context: qi })).rejects.toThrow('Fallo simulado creando work_orders');
        expect(getMeta().rolledBack).toBe(true);
        expect(getMeta().committed).toBe(false);
    });

    it('Escenario 2 y 8: Base existente compatible + ENUM legacy (pro/enterprise) marca baseline sin DDL ni alteración de datos', async () => {
        const { qi, getMeta } = buildMockQueryInterface({
            tables: [...BASELINE_TABLES],
            enumExtras: { enum_plans_name: ['pro', 'enterprise'] },
        });
        const logged: string[] = [];
        const memoryStorage = {
            executed: async () => [...logged],
            logMigration: async ({ name }: { name: string }) => {
                logged.push(name);
            },
            unlogMigration: async () => undefined,
        };

        const umzug = new Umzug({
            migrations: [{ name: '0001_baseline', up, down }],
            context: qi,
            storage: memoryStorage,
            logger: undefined,
        });

        const applied = await umzug.up();
        expect(applied.map((m) => m.name)).toEqual(['0001_baseline']);
        expect(logged).toEqual(['0001_baseline']);
        expect(qi.createTable).not.toHaveBeenCalled();
        expect(qi.addIndex).not.toHaveBeenCalled();
        expect(getMeta().committed).toBe(true);
    });

    it('Escenario 3: Tabla faltante falla y NO registra SequelizeMeta', async () => {
        const { qi, getMeta } = buildMockQueryInterface({
            tables: BASELINE_TABLES.filter((t) => t !== 'evidences'),
        });
        const logged: string[] = [];
        const umzug = new Umzug({
            migrations: [{ name: '0001_baseline', up, down }],
            context: qi,
            storage: {
                executed: async () => [...logged],
                logMigration: async ({ name }) => {
                    logged.push(name);
                },
                unlogMigration: async () => undefined,
            },
            logger: undefined,
        });

        await expect(umzug.up()).rejects.toThrow('[evidences] (missing_table)');
        expect(logged).toEqual([]);
        expect(getMeta().rolledBack).toBe(true);
    });

    it('Escenario 4: Columna faltante (evidences.etapa) detiene la migración', async () => {
        const { qi } = buildMockQueryInterface({
            tables: [...BASELINE_TABLES],
            omitColumn: { table: 'evidences', column: 'etapa' },
        });

        const result = await validateBaselineSchema(qi);
        expect(result.scenario).toBe('incompatible');
        expect(result.issues.some((i) => i.kind === 'missing_column' && i.table === 'evidences')).toBe(true);
        await expect(up({ context: qi })).rejects.toThrow('evidences.etapa');
    });

    it('Escenario 5: Tipo de dato incorrecto (work_orders.company_id como varchar) detiene la migración', async () => {
        const { qi } = buildMockQueryInterface({
            tables: [...BASELINE_TABLES],
            overrideType: { table: 'work_orders', column: 'company_id', type: 'character varying' },
        });

        await expect(up({ context: qi })).rejects.toThrow('(incompatible_type)');
    });

    it('Escenario 6: Clave foránea faltante (users.companyId) detiene la migración', async () => {
        const { qi } = buildMockQueryInterface({
            tables: [...BASELINE_TABLES],
            omitFk: { table: 'users', column: 'companyId' },
        });

        await expect(up({ context: qi })).rejects.toThrow('(missing_fk)');
    });

    it('Escenario 7: Índice faltante (work_orders.company_id) detiene la migración', async () => {
        const { qi } = buildMockQueryInterface({
            tables: [...BASELINE_TABLES],
            omitIndex: { table: 'work_orders', column: 'company_id' },
        });

        await expect(up({ context: qi })).rejects.toThrow('(missing_index)');
    });

    it('Protección down(): rechaza explícitamente reversión destructiva del baseline', async () => {
        await expect(down()).rejects.toThrow('no permite reversión destructiva automática');
    });
});

/**
 * Suite real opcional contra PostgreSQL aislado (solo corre si TEST_DATABASE_URL está definida).
 * Crea un schema temporal único y lo limpia al terminar; nunca toca producción.
 */
const testDbUrl = process.env.TEST_DATABASE_URL;
const describePgReal = testDbUrl ? describe : describe.skip;

describePgReal('0001_baseline — Integración real en PostgreSQL aislado (TEST_DATABASE_URL)', () => {
    const createIsolatedRunner = async (suffix: string) => {
        const dbName = `gosyt_test_${suffix}_${Date.now()}`.toLowerCase();
        const adminSeq = new Sequelize(testDbUrl!, {
            dialect: 'postgres',
            logging: false,
            pool: { max: 2, min: 0, acquire: 10000, idle: 10000 },
        });
        await adminSeq.authenticate();
        await adminSeq.query(`CREATE DATABASE "${dbName}"`);
        await adminSeq.close();

        const targetUrl = new URL(testDbUrl!);
        targetUrl.pathname = `/${dbName}`;

        const seq = new Sequelize(targetUrl.toString(), {
            dialect: 'postgres',
            logging: false,
            pool: { max: 5, min: 0, acquire: 10000, idle: 10000 },
        });
        await seq.authenticate();
        return { seq, dbName };
    };

    const cleanupRunner = async (seq: Sequelize, dbName: string) => {
        try {
            await seq.close();
        } finally {
            const adminSeq = new Sequelize(testDbUrl!, {
                dialect: 'postgres',
                logging: false,
                pool: { max: 1, min: 0, acquire: 10000, idle: 10000 },
            });
            try {
                await adminSeq.query(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`);
            } finally {
                await adminSeq.close();
            }
        }
    };

    it('Escenario A (Postgres real): Base vacía crea las 9 tablas, FKs, índices, UNIQUE, ENUM y 0 registros semilla', async () => {
        const { seq, dbName } = await createIsolatedRunner('esc_a');
        try {
            const qi = seq.getQueryInterface();
            const umzug = new Umzug({
                migrations: [{ name: '0001_baseline', up, down }],
                context: qi,
                storage: new SequelizeStorage({ sequelize: seq, tableName: 'SequelizeMeta' }),
                logger: undefined,
            });

            const applied = await umzug.up();
            expect(applied.map((m) => m.name)).toEqual(['0001_baseline']);

            const validation = await validateBaselineSchema(qi);
            expect(validation.scenario).toBe('compatible');
            expect(validation.compatible).toBe(true);
            expect(validation.issues).toEqual([]);

            const [pgVersionRows] = (await seq.query('SELECT version() AS v')) as [Array<{ v: string }>, unknown];
            expect(pgVersionRows[0].v).toContain('PostgreSQL');

            const [companyCount] = (await seq.query('SELECT COUNT(*)::int AS c FROM companies')) as [Array<{ c: number }>, unknown];
            const [userCount] = (await seq.query('SELECT COUNT(*)::int AS c FROM users')) as [Array<{ c: number }>, unknown];
            const [planCount] = (await seq.query('SELECT COUNT(*)::int AS c FROM plans')) as [Array<{ c: number }>, unknown];
            expect(companyCount[0].c).toBe(0);
            expect(userCount[0].c).toBe(0);
            expect(planCount[0].c).toBe(0);

            const [metaRows] = (await seq.query('SELECT name FROM "SequelizeMeta"')) as [Array<{ name: string }>, unknown];
            expect(metaRows.map((r) => r.name)).toEqual(['0001_baseline']);

            await expect(down()).rejects.toThrow('no permite reversión destructiva automática');
        } finally {
            await cleanupRunner(seq, dbName);
        }
    });

    it('Escenario B (Postgres real): Base existente compatible conserva datos y registra 0001_baseline en SequelizeMeta', async () => {
        const { seq, dbName } = await createIsolatedRunner('esc_b');
        try {
            const qi = seq.getQueryInterface();
            // Pre-crear esquema compatible sin SequelizeMeta
            await up({ context: qi });

            await qi.bulkInsert('companies', [
                { companyName: 'Empresa Piloto Real', isActive: true, createdAt: new Date(), updatedAt: new Date() },
            ]);
            await qi.bulkInsert('plans', [
                { name: 'basic', priceMonthly: 20, maxUsers: 8, description: 'Plan Test', createdAt: new Date(), updatedAt: new Date() },
            ]);

            const umzug = new Umzug({
                migrations: [{ name: '0001_baseline', up, down }],
                context: qi,
                storage: new SequelizeStorage({ sequelize: seq, tableName: 'SequelizeMeta' }),
                logger: undefined,
            });

            const applied = await umzug.up();
            expect(applied.map((m) => m.name)).toEqual(['0001_baseline']);

            const [companies] = (await seq.query('SELECT "companyName" FROM companies')) as [Array<{ companyName: string }>, unknown];
            expect(companies).toEqual([{ companyName: 'Empresa Piloto Real' }]);

            const [metaRows] = (await seq.query('SELECT name FROM "SequelizeMeta"')) as [Array<{ name: string }>, unknown];
            expect(metaRows.map((r) => r.name)).toEqual(['0001_baseline']);
        } finally {
            await cleanupRunner(seq, dbName);
        }
    });

    it('Escenario C (Postgres real): Base incompatible rechaza migración, NO registra SequelizeMeta y NO altera esquema', async () => {
        const { seq, dbName } = await createIsolatedRunner('esc_c');
        try {
            const qi = seq.getQueryInterface();
            await qi.createTable('companies', {
                id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
                companyName: { type: DataTypes.STRING, allowNull: false, unique: true },
                isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
                createdAt: { type: DataTypes.DATE, allowNull: false },
                updatedAt: { type: DataTypes.DATE, allowNull: false },
            });

            const umzug = new Umzug({
                migrations: [{ name: '0001_baseline', up, down }],
                context: qi,
                storage: new SequelizeStorage({ sequelize: seq, tableName: 'SequelizeMeta' }),
                logger: undefined,
            });

            await expect(umzug.up()).rejects.toThrow('Baseline rechazado');

            const tablesAfter = await qi.showAllTables();
            expect(tablesAfter).toContain('companies');
            expect(tablesAfter).not.toContain('work_orders');

            const executed = await umzug.executed();
            expect(executed).toEqual([]);
        } finally {
            await cleanupRunner(seq, dbName);
        }
    });

    it('Rollback (Postgres real): Error controlado durante creación revierte todas las tablas', async () => {
        const { seq, dbName } = await createIsolatedRunner('rollback');
        try {
            const qi = seq.getQueryInterface();
            const originalCreateTable = qi.createTable.bind(qi);
            jest.spyOn(qi, 'createTable').mockImplementation(async (tableName: any, attributes: any, options: any) => {
                if (tableName === 'work_orders') {
                    throw new Error('Error controlado en work_orders para probar rollback');
                }
                return originalCreateTable(tableName, attributes, options);
            });

            await expect(up({ context: qi })).rejects.toThrow('Error controlado en work_orders');

            const tablesAfter = await qi.showAllTables();
            expect(tablesAfter).toEqual([]);
        } finally {
            jest.restoreAllMocks();
            await cleanupRunner(seq, dbName);
        }
    });
});
