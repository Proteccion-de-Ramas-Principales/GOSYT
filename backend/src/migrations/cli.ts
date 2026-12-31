import sequelize from '../config/dbPostgres';
import { migrator } from './runner';
import { withMigrationAdvisoryLock } from './lock';

type CliAction = 'pending' | 'executed' | 'up' | 'down';

const VALID_ACTIONS = new Set<CliAction>(['pending', 'executed', 'up', 'down']);

const printMigrations = (label: string, names: string[]) => {
    if (names.length === 0) {
        console.log(`ℹ️ ${label}: 0 migraciones.`);
        return;
    }
    console.log(`📋 ${label} (${names.length}):`);
    for (const name of names) {
        console.log(`  - ${name}`);
    }
};

async function runCli() {
    const rawAction = (process.argv[2] || '').trim().toLowerCase() as CliAction;

    if (!VALID_ACTIONS.has(rawAction)) {
        console.error('❌ Acción inválida. Uso: cli.ts <pending|executed|up|down>');
        process.exit(1);
    }

    try {
        await sequelize.authenticate();

        if (rawAction === 'pending') {
            const pending = await migrator.pending();
            printMigrations('Migraciones pendientes', pending.map((m) => m.name));
        } else if (rawAction === 'executed') {
            const executed = await migrator.executed();
            printMigrations('Migraciones aplicadas', executed.map((m) => m.name));
        } else if (rawAction === 'up') {
            await withMigrationAdvisoryLock(sequelize, async () => {
                const applied = await migrator.up();
                printMigrations('Migraciones ejecutadas', applied.map((m) => m.name));
            });
        } else if (rawAction === 'down') {
            await withMigrationAdvisoryLock(sequelize, async () => {
                const reverted = await migrator.down();
                printMigrations('Migraciones revertidas', reverted.map((m) => m.name));
            });
        }
    } catch (error) {
        console.error('❌ Error ejecutando migraciones:', error instanceof Error ? error.message : 'Error desconocido');
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

void runCli();
