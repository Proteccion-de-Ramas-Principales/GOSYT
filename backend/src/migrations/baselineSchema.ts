import { DataTypes, QueryInterface, Transaction } from 'sequelize';

export const BASELINE_TABLES = [
    'companies',
    'plans',
    'users',
    'subscriptions',
    'payments',
    'work_orders',
    'work_order_technicians',
    'evidences',
    'notifications',
] as const;

export type BaselineTableName = (typeof BASELINE_TABLES)[number];

export interface ExpectedColumnSpec {
    name: string;
    acceptedTypes: string[];
    allowNull?: boolean;
    primaryKey?: boolean;
}

export interface ExpectedFkSpec {
    column: string;
    referencedTable: string;
    referencedColumn: string;
}

export interface ExpectedEnumSpec {
    table: BaselineTableName;
    column: string;
    requiredValues: string[];
}

export interface TableSchemaSpec {
    table: BaselineTableName;
    columns: ExpectedColumnSpec[];
    foreignKeys: ExpectedFkSpec[];
    indexes: string[][];
    uniqueColumns: string[];
    compositePrimaryKey?: string[];
}

export interface SchemaIssue {
    table: string;
    kind:
        | 'missing_table'
        | 'missing_column'
        | 'incompatible_type'
        | 'nullability_mismatch'
        | 'missing_fk'
        | 'missing_index'
        | 'missing_unique'
        | 'missing_pk'
        | 'missing_enum_value';
    detail: string;
}

export interface BaselineValidationResult {
    scenario: 'empty' | 'compatible' | 'incompatible';
    compatible: boolean;
    existingTables: string[];
    issues: SchemaIssue[];
}

const INT_TYPES = ['integer', 'int4', 'int'];
const STR_TYPES = ['character varying', 'varchar', 'string'];
const TEXT_TYPES = ['text'];
const BOOL_TYPES = ['boolean', 'bool'];
const DATE_TYPES = ['timestamp with time zone', 'timestamptz', 'timestamp without time zone', 'timestamp', 'datetime'];
const DATEONLY_TYPES = ['date'];
const DECIMAL_TYPES = ['numeric', 'decimal'];
const ENUM_TYPES = ['user-defined', 'enum'];

export const EXPECTED_SCHEMA: TableSchemaSpec[] = [
    {
        table: 'companies',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'companyName', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'trialExpiresAt', acceptedTypes: DATE_TYPES, allowNull: true },
            { name: 'isActive', acceptedTypes: BOOL_TYPES, allowNull: false },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [],
        indexes: [],
        uniqueColumns: ['companyName'],
    },
    {
        table: 'plans',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'name', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'priceMonthly', acceptedTypes: DECIMAL_TYPES, allowNull: false },
            { name: 'maxUsers', acceptedTypes: INT_TYPES, allowNull: true },
            { name: 'description', acceptedTypes: TEXT_TYPES, allowNull: true },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [],
        indexes: [],
        uniqueColumns: [],
    },
    {
        table: 'users',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'firstName', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'secondName', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'firstLastName', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'secondLastName', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'cedula', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'tipoDocumento', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'email', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'passwordHash', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'role', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'telefono', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'avatar', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'avatarPublicId', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'isActive', acceptedTypes: BOOL_TYPES, allowNull: false },
            { name: 'mustChangePassword', acceptedTypes: BOOL_TYPES, allowNull: false },
            { name: 'companyId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [{ column: 'companyId', referencedTable: 'companies', referencedColumn: 'id' }],
        indexes: [],
        uniqueColumns: ['email'],
    },
    {
        table: 'subscriptions',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'status', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'expiresAt', acceptedTypes: DATE_TYPES, allowNull: true },
            { name: 'companyId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'planId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [
            { column: 'companyId', referencedTable: 'companies', referencedColumn: 'id' },
            { column: 'planId', referencedTable: 'plans', referencedColumn: 'id' },
        ],
        indexes: [['companyId']],
        uniqueColumns: [],
    },
    {
        table: 'payments',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'companyId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'planId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'stripeSessionId', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'amount', acceptedTypes: DECIMAL_TYPES, allowNull: false },
            { name: 'currency', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'status', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'paidAt', acceptedTypes: DATE_TYPES, allowNull: true },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [
            { column: 'companyId', referencedTable: 'companies', referencedColumn: 'id' },
            { column: 'planId', referencedTable: 'plans', referencedColumn: 'id' },
        ],
        indexes: [],
        uniqueColumns: [],
    },
    {
        table: 'work_orders',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'numero_orden', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'titulo', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'descripcion', acceptedTypes: TEXT_TYPES, allowNull: false },
            { name: 'estado', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'prioridad', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'company_id', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'creado_por_id', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'lider_id', acceptedTypes: INT_TYPES, allowNull: true },
            { name: 'fecha_limite', acceptedTypes: DATE_TYPES, allowNull: true },
            { name: 'created_at', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updated_at', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [
            { column: 'company_id', referencedTable: 'companies', referencedColumn: 'id' },
            { column: 'creado_por_id', referencedTable: 'users', referencedColumn: 'id' },
            { column: 'lider_id', referencedTable: 'users', referencedColumn: 'id' },
        ],
        indexes: [['company_id'], ['estado']],
        uniqueColumns: [],
    },
    {
        table: 'work_order_technicians',
        columns: [
            { name: 'work_order_id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'user_id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
        ],
        foreignKeys: [
            { column: 'work_order_id', referencedTable: 'work_orders', referencedColumn: 'id' },
            { column: 'user_id', referencedTable: 'users', referencedColumn: 'id' },
        ],
        indexes: [],
        uniqueColumns: [],
        compositePrimaryKey: ['work_order_id', 'user_id'],
    },
    {
        table: 'evidences',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'companyId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'workOrderId', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'uploadedBy', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'url', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'publicId', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'tipo', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'etapa', acceptedTypes: ENUM_TYPES, allowNull: false },
            { name: 'comentario', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'evidenceDate', acceptedTypes: DATEONLY_TYPES, allowNull: false },
            { name: 'fileName', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'mimeType', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'sizeBytes', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'createdAt', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updatedAt', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [
            { column: 'companyId', referencedTable: 'companies', referencedColumn: 'id' },
            { column: 'workOrderId', referencedTable: 'work_orders', referencedColumn: 'id' },
            { column: 'uploadedBy', referencedTable: 'users', referencedColumn: 'id' },
        ],
        indexes: [['companyId'], ['workOrderId']],
        uniqueColumns: [],
    },
    {
        table: 'notifications',
        columns: [
            { name: 'id', acceptedTypes: INT_TYPES, allowNull: false, primaryKey: true },
            { name: 'user_id', acceptedTypes: INT_TYPES, allowNull: false },
            { name: 'type', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'title', acceptedTypes: STR_TYPES, allowNull: false },
            { name: 'message', acceptedTypes: TEXT_TYPES, allowNull: false },
            { name: 'link', acceptedTypes: STR_TYPES, allowNull: true },
            { name: 'is_read', acceptedTypes: BOOL_TYPES, allowNull: true },
            { name: 'created_at', acceptedTypes: DATE_TYPES, allowNull: false },
            { name: 'updated_at', acceptedTypes: DATE_TYPES, allowNull: false },
        ],
        foreignKeys: [{ column: 'user_id', referencedTable: 'users', referencedColumn: 'id' }],
        indexes: [['user_id'], ['is_read']],
        uniqueColumns: [],
    },
];

export const EXPECTED_ENUMS: ExpectedEnumSpec[] = [
    { table: 'users', column: 'role', requiredValues: ['superadmin', 'owner', 'jefe', 'tecnico'] },
    { table: 'plans', column: 'name', requiredValues: ['demo', 'basic', 'intermediate', 'advanced'] },
    { table: 'subscriptions', column: 'status', requiredValues: ['trial', 'active', 'expired', 'canceled'] },
    { table: 'payments', column: 'status', requiredValues: ['pending', 'completed', 'failed'] },
    {
        table: 'work_orders',
        column: 'estado',
        requiredValues: ['pendiente', 'asignada', 'en_progreso', 'reabierta', 'completada', 'cancelada'],
    },
    { table: 'work_orders', column: 'prioridad', requiredValues: ['baja', 'media', 'alta'] },
    { table: 'evidences', column: 'tipo', requiredValues: ['foto', 'video', 'documento'] },
    {
        table: 'evidences',
        column: 'etapa',
        requiredValues: ['acta_vecindad', 'antes', 'durante', 'despues', 'general'],
    },
];

const normalizeTableName = (entry: string | { tableName?: string; name?: string }): string => {
    if (typeof entry === 'string') return entry;
    return entry.tableName || entry.name || '';
};

const normalizeColumnType = (rawType: string): string => {
    return rawType
        .toLowerCase()
        .replace(/\(.*\)/, '')
        .trim();
};

const extractIndexColumns = (idx: any): string[] => {
    if (!Array.isArray(idx?.fields)) return [];
    return idx.fields.map((f: any) => (typeof f === 'string' ? f : f.attribute || f.name || '')).filter(Boolean);
};

export async function validateBaselineSchema(
    queryInterface: QueryInterface,
    transaction?: Transaction
): Promise<BaselineValidationResult> {
    const rawTables = (await queryInterface.showAllTables({ transaction } as any)) as Array<
        string | { tableName?: string; name?: string }
    >;
    const existingTables = rawTables.map(normalizeTableName).filter(Boolean);
    const existingSet = new Set(existingTables);

    const presentBaselineTables = BASELINE_TABLES.filter((t) => existingSet.has(t));
    if (presentBaselineTables.length === 0) {
        return {
            scenario: 'empty',
            compatible: true,
            existingTables,
            issues: [],
        };
    }

    const issues: SchemaIssue[] = [];

    for (const spec of EXPECTED_SCHEMA) {
        if (!existingSet.has(spec.table)) {
            issues.push({
                table: spec.table,
                kind: 'missing_table',
                detail: `Falta la tabla "${spec.table}" en PostgreSQL.`,
            });
            continue;
        }

        const described = await queryInterface.describeTable(spec.table, { transaction } as any);

        for (const col of spec.columns) {
            const actual = described[col.name];
            if (!actual) {
                issues.push({
                    table: spec.table,
                    kind: 'missing_column',
                    detail: `Falta la columna "${spec.table}.${col.name}".`,
                });
                continue;
            }

            const actualType = normalizeColumnType(actual.type || '');
            if (!col.acceptedTypes.some((accepted) => actualType.startsWith(accepted))) {
                issues.push({
                    table: spec.table,
                    kind: 'incompatible_type',
                    detail: `Columna "${spec.table}.${col.name}" tiene tipo "${actual.type}", se esperaba uno de [${col.acceptedTypes.join(', ')}].`,
                });
            }

            if (col.allowNull === false && actual.allowNull === true) {
                issues.push({
                    table: spec.table,
                    kind: 'nullability_mismatch',
                    detail: `Columna "${spec.table}.${col.name}" permite NULL pero debe ser NOT NULL.`,
                });
            }
        }

        if (spec.compositePrimaryKey) {
            for (const pkCol of spec.compositePrimaryKey) {
                const actualPk = described[pkCol];
                if (actualPk && !actualPk.primaryKey) {
                    issues.push({
                        table: spec.table,
                        kind: 'missing_pk',
                        detail: `Columna "${spec.table}.${pkCol}" no forma parte de la clave primaria compuesta.`,
                    });
                }
            }
        }

        if (spec.foreignKeys.length > 0) {
            const fkRefs = ((await queryInterface.getForeignKeyReferencesForTable(
                spec.table,
                { transaction } as any
            )) || []) as Array<{
                columnName?: string;
                referencedTableName?: string;
                referencedColumnName?: string;
            }>;

            for (const expectedFk of spec.foreignKeys) {
                const foundFk = fkRefs.some(
                    (ref) =>
                        ref.columnName === expectedFk.column &&
                        ref.referencedTableName === expectedFk.referencedTable &&
                        ref.referencedColumnName === expectedFk.referencedColumn
                );
                if (!foundFk) {
                    issues.push({
                        table: spec.table,
                        kind: 'missing_fk',
                        detail: `Falta clave foránea "${spec.table}.${expectedFk.column}" → "${expectedFk.referencedTable}.${expectedFk.referencedColumn}".`,
                    });
                }
            }
        }

        if (spec.indexes.length > 0 || spec.uniqueColumns.length > 0) {
            const rawIndexes = ((await queryInterface.showIndex(spec.table, { transaction } as any)) || []) as any[];

            for (const expectedIdxCols of spec.indexes) {
                const hasIdx = rawIndexes.some((idx) => {
                    const cols = extractIndexColumns(idx);
                    return (
                        cols.length >= expectedIdxCols.length &&
                        expectedIdxCols.every((colName, i) => cols[i] === colName)
                    );
                });
                if (!hasIdx) {
                    issues.push({
                        table: spec.table,
                        kind: 'missing_index',
                        detail: `Falta índice sobre (${expectedIdxCols.join(', ')}) en "${spec.table}".`,
                    });
                }
            }

            for (const uniqueCol of spec.uniqueColumns) {
                const hasUnique = rawIndexes.some((idx) => {
                    const cols = extractIndexColumns(idx);
                    return Boolean(idx.unique) && cols.length === 1 && cols[0] === uniqueCol;
                });
                if (!hasUnique) {
                    issues.push({
                        table: spec.table,
                        kind: 'missing_unique',
                        detail: `Falta restricción UNIQUE sobre "${spec.table}.${uniqueCol}".`,
                    });
                }
            }
        }
    }

    const sequelizeObj = (queryInterface as any).sequelize;
    if (sequelizeObj && typeof sequelizeObj.getDialect === 'function' && sequelizeObj.getDialect() === 'postgres') {
        const [enumRows] = (await sequelizeObj.query(
            `SELECT t.typname AS enum_name, e.enumlabel AS enum_value
             FROM pg_type t
             JOIN pg_enum e ON t.oid = e.enumtypid`,
            { transaction }
        )) as [Array<{ enum_name: string; enum_value: string }>, unknown];

        const enumMap = new Map<string, Set<string>>();
        for (const row of enumRows || []) {
            const current = enumMap.get(row.enum_name) || new Set<string>();
            current.add(row.enum_value);
            enumMap.set(row.enum_name, current);
        }

        for (const enumSpec of EXPECTED_ENUMS) {
            if (!existingSet.has(enumSpec.table)) continue;
            const enumTypeName = `enum_${enumSpec.table}_${enumSpec.column}`;
            const actualValues = enumMap.get(enumTypeName);
            if (!actualValues) continue;

            const missing = enumSpec.requiredValues.filter((v) => !actualValues.has(v));
            if (missing.length > 0) {
                issues.push({
                    table: enumSpec.table,
                    kind: 'missing_enum_value',
                    detail: `ENUM "${enumTypeName}" no contiene los valores requeridos: [${missing.join(', ')}].`,
                });
            }
        }
    }

    return {
        scenario: issues.length === 0 ? 'compatible' : 'incompatible',
        compatible: issues.length === 0,
        existingTables,
        issues,
    };
}

export async function createBaselineTables(
    queryInterface: QueryInterface,
    transaction: Transaction
): Promise<void> {
    await queryInterface.createTable(
        'companies',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            companyName: { type: DataTypes.STRING, allowNull: false, unique: true },
            trialExpiresAt: { type: DataTypes.DATE, allowNull: true },
            isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );

    await queryInterface.createTable(
        'plans',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            name: {
                type: DataTypes.ENUM('demo', 'basic', 'intermediate', 'advanced'),
                allowNull: false,
            },
            priceMonthly: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
            maxUsers: { type: DataTypes.INTEGER, allowNull: true },
            description: { type: DataTypes.TEXT, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );

    await queryInterface.createTable(
        'users',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            firstName: { type: DataTypes.STRING, allowNull: false },
            secondName: { type: DataTypes.STRING, allowNull: true },
            firstLastName: { type: DataTypes.STRING, allowNull: false },
            secondLastName: { type: DataTypes.STRING, allowNull: true },
            cedula: { type: DataTypes.STRING, allowNull: true },
            tipoDocumento: { type: DataTypes.STRING, allowNull: true },
            email: { type: DataTypes.STRING, allowNull: false, unique: true },
            passwordHash: { type: DataTypes.STRING, allowNull: false },
            role: {
                type: DataTypes.ENUM('superadmin', 'owner', 'jefe', 'tecnico'),
                allowNull: false,
            },
            telefono: { type: DataTypes.STRING, allowNull: true },
            avatar: { type: DataTypes.STRING, allowNull: true },
            avatarPublicId: { type: DataTypes.STRING, allowNull: true },
            isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
            mustChangePassword: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
            companyId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'companies', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );

    await queryInterface.createTable(
        'subscriptions',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            status: {
                type: DataTypes.ENUM('trial', 'active', 'expired', 'canceled'),
                allowNull: false,
                defaultValue: 'trial',
            },
            expiresAt: { type: DataTypes.DATE, allowNull: true },
            companyId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'companies', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            planId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'plans', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );
    await queryInterface.addIndex('subscriptions', ['companyId'], {
        name: 'subscriptions_company_id',
        transaction,
    });

    await queryInterface.createTable(
        'payments',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            companyId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'companies', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            planId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'plans', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            stripeSessionId: { type: DataTypes.STRING, allowNull: false },
            amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
            currency: { type: DataTypes.STRING, allowNull: false },
            status: {
                type: DataTypes.ENUM('pending', 'completed', 'failed'),
                allowNull: false,
            },
            paidAt: { type: DataTypes.DATE, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );

    await queryInterface.createTable(
        'work_orders',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            numero_orden: { type: DataTypes.STRING, allowNull: false },
            titulo: { type: DataTypes.STRING, allowNull: false },
            descripcion: { type: DataTypes.TEXT, allowNull: false },
            estado: {
                type: DataTypes.ENUM('pendiente', 'asignada', 'en_progreso', 'reabierta', 'completada', 'cancelada'),
                allowNull: false,
                defaultValue: 'pendiente',
            },
            prioridad: {
                type: DataTypes.ENUM('baja', 'media', 'alta'),
                allowNull: false,
                defaultValue: 'media',
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'companies', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            creado_por_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            lider_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            fecha_limite: { type: DataTypes.DATE, allowNull: true },
            created_at: { type: DataTypes.DATE, allowNull: false },
            updated_at: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );
    await queryInterface.addIndex('work_orders', ['company_id'], {
        name: 'idx_work_orders_company_id',
        transaction,
    });
    await queryInterface.addIndex('work_orders', ['estado'], {
        name: 'idx_work_orders_estado',
        transaction,
    });

    await queryInterface.createTable(
        'work_order_technicians',
        {
            work_order_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                allowNull: false,
                references: { model: 'work_orders', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            user_id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                allowNull: false,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
        },
        { transaction }
    );

    await queryInterface.createTable(
        'evidences',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            companyId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'companies', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            workOrderId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'work_orders', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            uploadedBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            url: { type: DataTypes.STRING, allowNull: false },
            publicId: { type: DataTypes.STRING, allowNull: false },
            tipo: {
                type: DataTypes.ENUM('foto', 'video', 'documento'),
                allowNull: false,
                defaultValue: 'foto',
            },
            etapa: {
                type: DataTypes.ENUM('acta_vecindad', 'antes', 'durante', 'despues', 'general'),
                allowNull: false,
                defaultValue: 'general',
            },
            comentario: { type: DataTypes.STRING(500), allowNull: true },
            evidenceDate: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
            fileName: { type: DataTypes.STRING(255), allowNull: true },
            mimeType: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'image/jpeg' },
            sizeBytes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );
    await queryInterface.addIndex('evidences', ['companyId'], {
        name: 'evidences_company_id',
        transaction,
    });
    await queryInterface.addIndex('evidences', ['workOrderId'], {
        name: 'evidences_work_order_id',
        transaction,
    });

    await queryInterface.createTable(
        'notifications',
        {
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'users', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'NO ACTION',
            },
            type: { type: DataTypes.STRING, allowNull: false },
            title: { type: DataTypes.STRING, allowNull: false },
            message: { type: DataTypes.TEXT, allowNull: false },
            link: { type: DataTypes.STRING, allowNull: true },
            is_read: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: false },
            created_at: { type: DataTypes.DATE, allowNull: false },
            updated_at: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction }
    );
    await queryInterface.addIndex('notifications', ['user_id'], {
        name: 'idx_notifications_user_id',
        transaction,
    });
    await queryInterface.addIndex('notifications', ['is_read'], {
        name: 'idx_notifications_is_read',
        transaction,
    });
}
