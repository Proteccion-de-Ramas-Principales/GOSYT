import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sanitizeBackupErrorMessage } from './backupManifest';
import type { ExternalStorageAdapter } from './externalBackupUpload';

export type CloudinaryResourceType = 'image' | 'video' | 'raw';
export type CloudinarySourceTable = 'evidences' | 'users' | 'leads';

export interface CloudinaryAssetRef {
    publicId: string;
    resourceType: CloudinaryResourceType;
    version?: string;
    url: string;
    sourceTable: CloudinarySourceTable;
    recordId: number | string;
    companyId?: number | null;
}

export interface SyncedAssetRecord {
    publicId: string;
    resourceType: CloudinaryResourceType;
    version: string;
    sourceTable: CloudinarySourceTable;
    remoteKey: string;
    sizeBytes: number;
    sha256: string;
    syncedAt: string;
    status: 'active' | 'superseded' | 'missing_in_origin';
}

export interface CloudinarySyncIndex {
    schemaVersion: 1;
    updatedAt: string;
    assets: Record<string, SyncedAssetRecord>; // key: `${publicId}::v${version}`
}

export interface FailedAssetSync {
    publicId: string;
    version: string;
    sourceTable: CloudinarySourceTable;
    reason: string;
}

export interface CloudinarySyncResult {
    overallStatus: 'success' | 'partial' | 'failed';
    totalInInventory: number;
    downloaded: number;
    skippedUnchanged: number;
    modifiedVersionsAdded: number;
    preservedDeletedInOrigin: number;
    failed: FailedAssetSync[];
    stoppedByLimit: boolean;
}

export interface CloudinarySyncOptions {
    inventory: CloudinaryAssetRef[];
    indexPath: string;
    adapter: ExternalStorageAdapter;
    remotePrefix?: string;
    allowedHosts?: string[];
    allowHttpInTest?: boolean;
    delayMs?: number;
    maxAssetsPerRun?: number;
    maxAssetBytes?: number;
    timeoutMs?: number;
    fetchFn?: typeof fetch;
}

const DEFAULT_ALLOWED_HOSTS = ['res.cloudinary.com'];
const DEFAULT_MAX_ASSET_BYTES = 50 * 1024 * 1024; // 50 MB
const DEFAULT_TIMEOUT_MS = 10_000;

export class CloudinarySyncError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'CloudinarySyncError';
    }
}

const sanitizeErr = (err: unknown): string => {
    const raw =
        err instanceof Error
            ? err.message
            : typeof err === 'string'
              ? err
              : 'Error desconocido en sincronización Cloudinary.';
    return sanitizeBackupErrorMessage(raw)
        .replace(/(API_SECRET|API_KEY|BACKUP_ENCRYPTION_KEY)=([^\s]+)/gi, '$1=***')
        .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer ***');
};

export const extractCloudinaryVersion = (url: string, explicitVersion?: string): string => {
    if (explicitVersion && /^[a-zA-Z0-9._-]+$/.test(explicitVersion)) {
        return explicitVersion;
    }
    const match = url.match(/\/v(\d+)\//);
    return match ? match[1] : '1';
};

/**
 * Valida publicId contra path traversal y construye clave remota segura.
 */
export const buildSafeCloudinaryRemoteKey = (
    remotePrefix: string,
    publicId: string,
    version: string
): string => {
    if (!publicId || publicId.startsWith('/') || publicId.includes('\\') || publicId.includes('..') || publicId.includes('\0')) {
        throw new CloudinarySyncError(`publicId inválido o con traversal rechazado: "${publicId}".`);
    }
    if (!/^[a-zA-Z0-9._/-]+$/.test(publicId)) {
        throw new CloudinarySyncError(`publicId contiene caracteres no permitidos: "${publicId}".`);
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(version)) {
        throw new CloudinarySyncError(`Versión inválida: "${version}".`);
    }

    const cleanPrefix = remotePrefix.replace(/^\/+|\/+$/g, '');
    const normalizedId = publicId.replace(/^\/+|\/+$/g, '');
    return cleanPrefix
        ? `${cleanPrefix}/${normalizedId}__v${version}`
        : `${normalizedId}__v${version}`;
};

const isPrivateOrMetadataIp = (host: string): boolean => {
    const lower = host.toLowerCase();
    if (lower === 'localhost' || lower === '::1' || lower === '0.0.0.0') return true;
    if (lower.startsWith('127.') || lower.startsWith('10.') || lower.startsWith('169.254.')) return true;
    if (lower.startsWith('192.168.')) return true;
    const match172 = lower.match(/^172\.(\d+)\./);
    if (match172) {
        const second = Number(match172[1]);
        if (second >= 16 && second <= 31) return true;
    }
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) return true;
    return false;
};

/**
 * Protección contra SSRF: exige HTTPS (salvo test explícito), valida host permitido y bloquea IPs internas/metadata.
 */
export const assertSafeAssetUrl = (
    rawUrl: string,
    options: { allowedHosts?: string[]; allowHttpInTest?: boolean } = {}
): URL => {
    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        throw new CloudinarySyncError('URL de activo inválida.');
    }

    const allowHttp = Boolean(options.allowHttpInTest);
    if (parsed.protocol !== 'https:' && !(allowHttp && parsed.protocol === 'http:')) {
        throw new CloudinarySyncError(`Protocolo no permitido en URL de activo: "${parsed.protocol}".`);
    }

    const allowedHosts = (options.allowedHosts ?? DEFAULT_ALLOWED_HOSTS).map((h) => h.toLowerCase());
    const hostname = parsed.hostname.toLowerCase();

    if (!allowedHosts.includes(hostname)) {
        throw new CloudinarySyncError(`Host no autorizado (SSRF bloqueado): "${hostname}".`);
    }

    // Bloquea IPs privadas/metadata salvo que se haya autorizado explícitamente en entorno de pruebas local
    if (isPrivateOrMetadataIp(hostname) && !allowHttp) {
        throw new CloudinarySyncError(`IP interna o de metadatos bloqueada (SSRF): "${hostname}".`);
    }

    return parsed;
};

export const loadSyncIndex = async (indexPath: string): Promise<CloudinarySyncIndex> => {
    if (!fs.existsSync(indexPath)) {
        return {
            schemaVersion: 1,
            updatedAt: new Date(0).toISOString(),
            assets: {},
        };
    }

    const raw = await fs.promises.readFile(indexPath, 'utf8');
    const parsed = JSON.parse(raw) as CloudinarySyncIndex;
    if (parsed.schemaVersion !== 1 || typeof parsed.assets !== 'object' || parsed.assets === null) {
        throw new CloudinarySyncError('Formato de índice de sincronización Cloudinary inválido.');
    }
    return parsed;
};

/**
 * Persistencia atómica del índice (archivo temporal + rename, permisos 0o600).
 */
export const saveSyncIndexAtomic = async (
    indexPath: string,
    index: CloudinarySyncIndex
): Promise<void> => {
    const dir = path.dirname(indexPath);
    await fs.promises.mkdir(dir, { recursive: true, mode: 0o700 });
    const tmpPath = `${indexPath}.${process.pid}.${Date.now()}.tmp`;
    const nextIndex: CloudinarySyncIndex = {
        ...index,
        updatedAt: new Date().toISOString(),
    };
    await fs.promises.writeFile(tmpPath, JSON.stringify(nextIndex, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
    });
    await fs.promises.rename(tmpPath, indexPath);
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sincronización incremental de solo lectura desde Cloudinary hacia ExternalStorageAdapter.
 * - No modifica ni borra archivos originales en Cloudinary.
 * - No borra versiones anteriores en almacenamiento secundario.
 * - Rechaza redirecciones (SSRF) y verifica tamaño + SHA-256 antes y después de subir.
 */
export const syncCloudinaryBackups = async (
    options: CloudinarySyncOptions
): Promise<CloudinarySyncResult> => {
    const remotePrefix = options.remotePrefix ?? 'cloudinary-mirror';
    const maxAssetBytes = options.maxAssetBytes ?? DEFAULT_MAX_ASSET_BYTES;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const delayMs = options.delayMs ?? 0;
    const maxAssetsPerRun = options.maxAssetsPerRun ?? Number.POSITIVE_INFINITY;
    const fetchImpl = options.fetchFn ?? fetch;

    const index = await loadSyncIndex(options.indexPath);
    const activeKeysInInventory = new Set<string>();
    const activePublicIds = new Set<string>(options.inventory.map((a) => a.publicId));

    let downloaded = 0;
    let skippedUnchanged = 0;
    let modifiedVersionsAdded = 0;
    let stoppedByLimit = false;
    const failed: FailedAssetSync[] = [];

    const tmpWorkDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gosyt-cloud-sync-'));

    try {
        for (const asset of options.inventory) {
            const version = extractCloudinaryVersion(asset.url, asset.version);
            const indexKey = `${asset.publicId}::v${version}`;
            activeKeysInInventory.add(indexKey);

            const existing = index.assets[indexKey];
            if (existing && existing.status === 'active') {
                const stillRemote = await options.adapter.existsRemote(existing.remoteKey);
                if (stillRemote) {
                    skippedUnchanged += 1;
                    continue;
                }
            }

            if (downloaded >= maxAssetsPerRun) {
                stoppedByLimit = true;
                continue;
            }

            try {
                const safeUrl = assertSafeAssetUrl(asset.url, {
                    allowedHosts: options.allowedHosts,
                    allowHttpInTest: options.allowHttpInTest,
                });
                const remoteKey = buildSafeCloudinaryRemoteKey(remotePrefix, asset.publicId, version);

                // Detectar si existía otra versión previa del mismo publicId (activo modificado)
                const hadPreviousVersion = Object.values(index.assets).some(
                    (rec) => rec.publicId === asset.publicId && rec.version !== version
                );

                // Nunca sobrescribir si el artefacto versionado ya existe en almacenamiento remoto
                if (await options.adapter.existsRemote(remoteKey)) {
                    const remoteCheck = await options.adapter.verifyRemoteFile(remoteKey);
                    if (remoteCheck.exists && remoteCheck.sizeBytes !== null && remoteCheck.sha256) {
                        index.assets[indexKey] = {
                            publicId: asset.publicId,
                            resourceType: asset.resourceType,
                            version,
                            sourceTable: asset.sourceTable,
                            remoteKey,
                            sizeBytes: remoteCheck.sizeBytes,
                            sha256: remoteCheck.sha256,
                            syncedAt: new Date().toISOString(),
                            status: 'active',
                        };
                        await saveSyncIndexAtomic(options.indexPath, index);
                        skippedUnchanged += 1;
                        continue;
                    }
                }

                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), timeoutMs);
                let buffer: Buffer;
                try {
                    const response = await fetchImpl(safeUrl.toString(), {
                        method: 'GET',
                        redirect: 'manual',
                        signal: controller.signal,
                    });

                    if (response.status >= 300 && response.status < 400) {
                        throw new CloudinarySyncError(
                            `Redirección bloqueada (${response.status}) por protección SSRF.`
                        );
                    }
                    if (!response.ok) {
                        throw new CloudinarySyncError(`HTTP ${response.status} al leer activo origen.`);
                    }

                    const contentLengthHeader = response.headers.get('content-length');
                    if (contentLengthHeader && Number(contentLengthHeader) > maxAssetBytes) {
                        throw new CloudinarySyncError(
                            `Activo excede tamaño máximo permitido (${maxAssetBytes} bytes).`
                        );
                    }

                    const arrayBuf = await response.arrayBuffer();
                    buffer = Buffer.from(arrayBuf);
                    if (buffer.length > maxAssetBytes) {
                        throw new CloudinarySyncError(
                            `Binario descargado excede tamaño máximo permitido (${maxAssetBytes} bytes).`
                        );
                    }
                } finally {
                    clearTimeout(timer);
                }

                const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
                const sizeBytes = buffer.length;
                const localTmpFile = path.join(tmpWorkDir, `asset-${downloaded}-${Date.now()}.bin`);

                await fs.promises.writeFile(localTmpFile, buffer, { mode: 0o600 });
                try {
                    await options.adapter.uploadFile(localTmpFile, remoteKey);
                } finally {
                    await fs.promises.rm(localTmpFile, { force: true });
                }

                const remoteVerification = await options.adapter.verifyRemoteFile(remoteKey);
                if (
                    !remoteVerification.exists ||
                    remoteVerification.sizeBytes !== sizeBytes ||
                    remoteVerification.sha256 !== sha256
                ) {
                    throw new CloudinarySyncError(
                        `Verificación remota fallida (tamaño/SHA-256) para "${remoteKey}".`
                    );
                }

                index.assets[indexKey] = {
                    publicId: asset.publicId,
                    resourceType: asset.resourceType,
                    version,
                    sourceTable: asset.sourceTable,
                    remoteKey,
                    sizeBytes,
                    sha256,
                    syncedAt: new Date().toISOString(),
                    status: 'active',
                };

                // Persistir progreso tras cada activo verificado para soportar reanudación ante interrupciones
                await saveSyncIndexAtomic(options.indexPath, index);

                downloaded += 1;
                if (hadPreviousVersion) {
                    modifiedVersionsAdded += 1;
                }

                if (delayMs > 0) {
                    await sleep(delayMs);
                }
            } catch (err) {
                failed.push({
                    publicId: asset.publicId,
                    version,
                    sourceTable: asset.sourceTable,
                    reason: sanitizeErr(err),
                });
            }
        }

        // Conservar respaldos previos cuyos registros ya no aparecen en el inventario (nunca borrar)
        let preservedDeletedInOrigin = 0;
        for (const [key, record] of Object.entries(index.assets)) {
            if (!activeKeysInInventory.has(key)) {
                if (!activePublicIds.has(record.publicId)) {
                    preservedDeletedInOrigin += 1;
                    if (record.status !== 'missing_in_origin') {
                        index.assets[key] = { ...record, status: 'missing_in_origin' };
                    }
                } else if (record.status === 'active') {
                    index.assets[key] = { ...record, status: 'superseded' };
                }
            }
        }
        await saveSyncIndexAtomic(options.indexPath, index);

        let overallStatus: CloudinarySyncResult['overallStatus'] = 'success';
        if (failed.length > 0) {
            overallStatus = downloaded > 0 || skippedUnchanged > 0 ? 'partial' : 'failed';
        }

        return {
            overallStatus,
            totalInInventory: options.inventory.length,
            downloaded,
            skippedUnchanged,
            modifiedVersionsAdded,
            preservedDeletedInOrigin,
            failed,
            stoppedByLimit,
        };
    } finally {
        await fs.promises.rm(tmpWorkDir, { recursive: true, force: true });
    }
};
