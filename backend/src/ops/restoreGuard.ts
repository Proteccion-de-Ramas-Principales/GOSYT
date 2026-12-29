import fs from 'node:fs';
import path from 'node:path';
import { computeFileSha256, type BackupManifest } from './backupManifest';

const FORBIDDEN_HOST_PATTERNS = [
    /railway\.app$/i,
    /rlwy\.net$/i,
    /mongodb\.net$/i,
    /render\.com$/i,
    /supabase\.co$/i,
    /neon\.tech$/i,
    /amazonaws\.com$/i,
    /azure\.com$/i,
];

const ALLOWED_LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost']);
const FORBIDDEN_DB_NAME_PATTERN = /(^|[_-])(prod|production|staging)([_-]|$)/i;

export class RestoreGuardError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'RestoreGuardError';
    }
}

export interface RestoreTargetCheckInput {
    targetEnv: string;
    databaseUrl: string;
    mongoUri?: string;
    confirmTargetDb: string;
    nodeEnv?: string;
}

const extractDbNameFromUrl = (rawUrl: string): { host: string; dbName: string } => {
    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        throw new RestoreGuardError('URL de base de datos destino inválida.');
    }

    const host = (parsed.hostname || '').trim().toLowerCase();
    const dbName = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
    return { host, dbName };
};

/**
 * Impide restaurar sobre producción, staging o hosts remotos gestionados.
 * Solo permite entornos explícitamente aislados (localhost/127.0.0.1 o contenedores locales)
 * y exige confirmación exacta del nombre de la base destino.
 */
export const assertIsolatedRestoreTarget = (
    input: RestoreTargetCheckInput
): { pgHost: string; pgDbName: string } => {
    const normalizedNodeEnv = (input.nodeEnv || '').trim().toLowerCase();
    if (normalizedNodeEnv === 'production' || normalizedNodeEnv === 'staging') {
        throw new RestoreGuardError(
            `Restauración bloqueada: NODE_ENV="${normalizedNodeEnv}" no permite restauraciones.`
        );
    }

    if (input.targetEnv !== 'isolated') {
        throw new RestoreGuardError(
            `Restauración bloqueada: targetEnv debe ser "isolated" (recibido "${input.targetEnv}").`
        );
    }

    const { host: pgHost, dbName: pgDbName } = extractDbNameFromUrl(input.databaseUrl);
    if (!pgDbName) {
        throw new RestoreGuardError('DATABASE_URL destino debe especificar un nombre de base de datos.');
    }

    for (const pattern of FORBIDDEN_HOST_PATTERNS) {
        if (pattern.test(pgHost)) {
            throw new RestoreGuardError(
                `Restauración bloqueada: el host PostgreSQL "${pgHost}" coincide con un proveedor gestionado/productivo.`
            );
        }
    }

    if (!ALLOWED_LOCAL_HOSTS.has(pgHost) && !pgHost.includes('isolated') && !pgHost.includes('test')) {
        throw new RestoreGuardError(
            `Restauración bloqueada: el host "${pgHost}" no está reconocido como entorno aislado.`
        );
    }

    if (FORBIDDEN_DB_NAME_PATTERN.test(pgDbName)) {
        throw new RestoreGuardError(
            `Restauración bloqueada: el nombre de base "${pgDbName}" parece corresponder a producción o staging.`
        );
    }

    if (input.confirmTargetDb !== pgDbName) {
        throw new RestoreGuardError(
            `Confirmación requerida: confirmTargetDb ("${input.confirmTargetDb}") no coincide con "${pgDbName}".`
        );
    }

    if (input.mongoUri) {
        const { host: mongoHost, dbName: mongoDb } = extractDbNameFromUrl(input.mongoUri);
        for (const pattern of FORBIDDEN_HOST_PATTERNS) {
            if (pattern.test(mongoHost)) {
                throw new RestoreGuardError(
                    `Restauración bloqueada: el host MongoDB "${mongoHost}" coincide con un proveedor gestionado/productivo.`
                );
            }
        }
        if (FORBIDDEN_DB_NAME_PATTERN.test(mongoDb)) {
            throw new RestoreGuardError(
                `Restauración bloqueada: la base MongoDB "${mongoDb}" parece corresponder a producción o staging.`
            );
        }
    }

    return { pgHost, pgDbName };
};

/**
 * Valida que manifest.json exista, corresponda a un respaldo completo y sus checksums SHA-256 coincidan.
 */
export const validateManifestForRestore = async (
    backupDir: string
): Promise<BackupManifest> => {
    const manifestPath = path.join(backupDir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
        throw new RestoreGuardError(`No existe manifest.json en "${backupDir}".`);
    }

    const raw = await fs.promises.readFile(manifestPath, 'utf8');
    const manifest = JSON.parse(raw) as BackupManifest;

    if (manifest.overallStatus !== 'success' || manifest.validationStatus !== 'verified') {
        throw new RestoreGuardError(
            `Respaldo no apto para restauración: overallStatus="${manifest.overallStatus}", validationStatus="${manifest.validationStatus}".`
        );
    }

    const verifyEngine = async (engineName: string, record?: BackupManifest['engines']['postgres']) => {
        if (!record) return;
        if (record.status !== 'success' || !record.verified) {
            throw new RestoreGuardError(`Motor ${engineName} no está verificado en manifest.json.`);
        }
        const artifactName = manifest.encrypted ? record.encryptedFile : record.file;
        if (!artifactName) {
            throw new RestoreGuardError(`Falta nombre de archivo para ${engineName} en manifest.json.`);
        }
        const artifactPath = path.join(backupDir, artifactName);
        if (!fs.existsSync(artifactPath)) {
            throw new RestoreGuardError(`Falta archivo de respaldo "${artifactName}" en "${backupDir}".`);
        }
        const { sha256 } = await computeFileSha256(artifactPath);
        if (sha256 !== record.sha256) {
            throw new RestoreGuardError(
                `Checksum SHA-256 inválido para "${artifactName}": archivo alterado o corrupto.`
            );
        }
    };

    await verifyEngine('postgres', manifest.engines.postgres);
    if (manifest.engines.mongodb) {
        await verifyEngine('mongodb', manifest.engines.mongodb);
    }

    return manifest;
};

/**
 * Impide restaurar sobre bases o colecciones que ya contienen tablas/datos.
 */
export const assertTargetDatabasesEmpty = (counts: {
    pgTableCount: number;
    mongoCollectionCount?: number;
}): void => {
    if (counts.pgTableCount > 0) {
        throw new RestoreGuardError(
            `Destino PostgreSQL no vacío (${counts.pgTableCount} tablas existentes). No se permite sobrescribir.`
        );
    }
    if ((counts.mongoCollectionCount ?? 0) > 0) {
        throw new RestoreGuardError(
            `Destino MongoDB no vacío (${counts.mongoCollectionCount} colecciones existentes). No se permite sobrescribir.`
        );
    }
};

export interface RestoredIntegrityReport {
    sequelizeMetaCount: number;
    pendingMigrations: string[];
    orphanCounts: {
        usersWithoutCompany: number;
        ordersWithoutCompany: number;
        evidencesWithoutOrder: number;
        techniciansWithoutRefs: number;
    };
    mongoMessagesWithoutOrderOrCompany?: number;
}

export const validateRestoredIntegrity = (report: RestoredIntegrityReport): void => {
    const errors: string[] = [];

    if (report.sequelizeMetaCount < 1) {
        errors.push('SequelizeMeta no contiene migraciones aplicadas tras restaurar.');
    }
    if (report.pendingMigrations.length > 0) {
        errors.push(`Existen migraciones pendientes tras restaurar: ${report.pendingMigrations.join(', ')}`);
    }
    if (report.orphanCounts.usersWithoutCompany > 0) {
        errors.push(`Se detectaron ${report.orphanCounts.usersWithoutCompany} usuarios sin empresa.`);
    }
    if (report.orphanCounts.ordersWithoutCompany > 0) {
        errors.push(`Se detectaron ${report.orphanCounts.ordersWithoutCompany} órdenes sin empresa.`);
    }
    if (report.orphanCounts.evidencesWithoutOrder > 0) {
        errors.push(`Se detectaron ${report.orphanCounts.evidencesWithoutOrder} evidencias sin orden.`);
    }
    if (report.orphanCounts.techniciansWithoutRefs > 0) {
        errors.push(
            `Se detectaron ${report.orphanCounts.techniciansWithoutRefs} asignaciones sin orden o técnico.`
        );
    }
    if ((report.mongoMessagesWithoutOrderOrCompany ?? 0) > 0) {
        errors.push(
            `Se detectaron ${report.mongoMessagesWithoutOrderOrCompany} mensajes en MongoDB sin orden/empresa válida en PostgreSQL.`
        );
    }

    if (errors.length > 0) {
        throw new RestoreGuardError(`Validación de integridad post-restauración fallida:\n- ${errors.join('\n- ')}`);
    }
};

export interface CloudinarySampleResult {
    checked: number;
    accessible: number;
    failed: number;
    failures: Array<{ url: string; status: number | string }>;
}

/**
 * Muestreo de accesibilidad de recursos Cloudinary mediante solicitudes HTTP HEAD de solo lectura.
 * Nunca modifica ni elimina recursos.
 */
export const sampleCloudinaryAccessibility = async (
    urls: string[],
    options: {
        limit?: number;
        timeoutMs?: number;
        fetchFn?: typeof fetch;
    } = {}
): Promise<CloudinarySampleResult> => {
    const limit = options.limit ?? 10;
    const timeoutMs = options.timeoutMs ?? 5000;
    const fetchImpl = options.fetchFn ?? fetch;

    const uniqueSample = Array.from(new Set(urls.filter(Boolean))).slice(0, limit);
    let accessible = 0;
    const failures: Array<{ url: string; status: number | string }> = [];

    for (const url of uniqueSample) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                const res = await fetchImpl(url, {
                    method: 'HEAD',
                    signal: controller.signal,
                });
                if (res.ok) {
                    accessible += 1;
                } else {
                    failures.push({ url, status: res.status });
                }
            } finally {
                clearTimeout(timer);
            }
        } catch (err) {
            failures.push({
                url,
                status: err instanceof Error ? err.message : 'network_error',
            });
        }
    }

    return {
        checked: uniqueSample.length,
        accessible,
        failed: failures.length,
        failures,
    };
};

async function main() {
    const [, , command, ...args] = process.argv;

    if (command === 'check-target') {
        const [targetEnv, confirmTargetDb] = args;
        const result = assertIsolatedRestoreTarget({
            targetEnv: targetEnv || '',
            databaseUrl: process.env.DATABASE_URL || '',
            mongoUri: process.env.MONGO_URI || undefined,
            confirmTargetDb: confirmTargetDb || '',
            nodeEnv: process.env.NODE_ENV,
        });
        console.log(JSON.stringify(result));
        return;
    }

    if (command === 'verify-manifest') {
        const [backupDir] = args;
        if (!backupDir) throw new Error('Uso: verify-manifest <backupDir>');
        const manifest = await validateManifestForRestore(backupDir);
        console.log(JSON.stringify(manifest));
        return;
    }

    if (command === 'check-empty') {
        const pgCount = Number(args[0] ?? '0');
        const mongoCount = Number(args[1] ?? '0');
        assertTargetDatabasesEmpty({ pgTableCount: pgCount, mongoCollectionCount: mongoCount });
        console.log(JSON.stringify({ empty: true }));
        return;
    }

    if (command === 'check-cloudinary') {
        const urls = args.filter(Boolean);
        const res = await sampleCloudinaryAccessibility(urls);
        console.log(JSON.stringify(res));
        if (res.failed > 0) {
            process.exitCode = 1;
        }
        return;
    }

    throw new Error(`Comando no reconocido en restoreGuard: ${command || '(vacío)'}`);
}

if (require.main === module) {
    main().catch((err) => {
        console.error('❌ Error en restoreGuard:', err instanceof Error ? err.message : err);
        process.exitCode = 1;
    });
}
