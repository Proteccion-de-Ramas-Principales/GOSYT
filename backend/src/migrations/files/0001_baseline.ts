import type { QueryInterface } from 'sequelize';
import {
    createBaselineTables,
    validateBaselineSchema,
} from '../baselineSchema';

export async function up({ context: queryInterface }: { context: QueryInterface }): Promise<void> {
    await queryInterface.sequelize.transaction(async (transaction) => {
        const validation = await validateBaselineSchema(queryInterface, transaction);

        if (validation.scenario === 'empty') {
            await createBaselineTables(queryInterface, transaction);
            return;
        }

        if (validation.scenario === 'compatible') {
            // Base existente y 100% compatible: no se ejecutan DDL ni DML; Umzug registrará el baseline.
            return;
        }

        const summary = validation.issues
            .map((issue) => `- [${issue.table}] (${issue.kind}): ${issue.detail}`)
            .join('\n');

        throw new Error(
            `Baseline rechazado: la base de datos existente presenta diferencias estructurales.\n${summary}`
        );
    });
}

export async function down(): Promise<void> {
    throw new Error(
        'Operación bloqueada: 0001_baseline no permite reversión destructiva automática (DROP TABLE).'
    );
}
