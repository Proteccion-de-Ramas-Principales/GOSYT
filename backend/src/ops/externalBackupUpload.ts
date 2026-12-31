import fs from 'node:fs';
import path from 'node:path';
import {
    computeFileSha256,
    sanitizeBackupErrorMessage,
    type BackupManifest,
} from './backupManifest';
import { validateManifestForRestore } from './restoreGuard';

const GCM_MAGIC_HEADER = Buffer.from('GOSYT_GCM_V1', 'ascii');

export class ExternalBackupUploadError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ExternalBackupUploadError';
    }
}

export interface RemoteVerificationResult {
    exists: boolean;
    sizeBytes: number | null;
    sha256: string | null;
}

export interface ExternalStorageAdapter {
    existsRemote(remoteKey: string): Promise<boolean>;
    uploadFile(localPath: string, remoteKey: string): Promise<void>;
    verifyRemoteFile(remoteKey: string): Promise<RemoteVerificationResult>;
}

export interface ExternalUploadOptions {
    backupDir: string;
    adapter: ExternalStorageAdapter;
    remotePrefix?: string;
}

export interface UploadedArtifactSummary {
    fileName: string;
    remoteKey: string;
    sizeBytes: number;
    sha256: string;
    verified: boolean;
}

export interface ExternalUploadResult {
    backupId: string;
    uploadedArtifacts: UploadedArtifactSummary[];
    manifestRemoteKey: string;
    manifestSha256: string;
    safeToPruneLocal: boolean;
    localFilesPreserved: true;
}

const sanitizeMessage = (err: unknown): string => {
    const raw =
        err instanceof Error
            ? err.message
            : typeof err === 'string'
              ? err
              : 'Error desconocido durante la subida externa.';
    return sanitizeBackupErrorMessage(raw)
        .replace(/(AWS_SECRET_ACCESS_KEY|RCLONE_[A-Z_]*|BACKUP_ENCRYPTION_KEY|ACCESS_KEY|SECRET_KEY)=([^\s]+)/gi, '$1=***')
        .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer ***');
};

/**
 * Garantiza que un nombre de archivo o identificador no contenga traversal ni salga de baseDir.
 */
export const resolveSafeChildPath = (baseDir: string, relativeName: string): string => {
    if (!relativeName || path.isAbsolute(relativeName)) {
        throw new ExternalBackupUploadError(
            `Ruta de artefacto inválida o absoluta rechazada: "${relativeName}".`
        );
    }

    const normalized = relativeName.replace(/\\/g, '/');
    if (normalized.includes('/') || normalized.includes('..') || normalized.includes('\0')) {
        throw new ExternalBackupUploadError(
            `Ruta de artefacto sospechosa (traversal rechazado): "${relativeName}".`
        );
    }

    const resolvedBase = path.resolve(baseDir);
    const resolvedTarget = path.resolve(resolvedBase, relativeName);
    const relative = path.relative(resolvedBase, resolvedTarget);
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
        throw new ExternalBackupUploadError(
            `El artefacto "${relativeName}" escapa del directorio del respaldo.`
        );
    }

    return resolvedTarget;
};

const assertSafeBackupId = (backupId: string): string => {
    if (!backupId || !/^[a-zA-Z0-9._-]+$/.test(backupId) || backupId.includes('..')) {
        throw new ExternalBackupUploadError(
            `backupId inválido para almacenamiento remoto: "${backupId}".`
        );
    }
    return backupId;
};

const assertGcmHeader = async (filePath: string, fileName: string): Promise<void> => {
    const fd = await fs.promises.open(filePath, 'r');
    try {
        const header = Buffer.alloc(GCM_MAGIC_HEADER.length);
        const { bytesRead } = await fd.read(header, 0, GCM_MAGIC_HEADER.length, 0);
        if (bytesRead < GCM_MAGIC_HEADER.length || !header.equals(GCM_MAGIC_HEADER)) {
            throw new ExternalBackupUploadError(
                `El artefacto "${fileName}" no cumple el formato cifrado autenticado GOSYT_GCM_V1.`
            );
        }
    } finally {
        await fd.close();
    }
};

const buildRemoteKey = (prefix: string, backupId: string, fileName: string): string => {
    const cleanPrefix = prefix.replace(/^\/+|\/+$/g, '');
    return cleanPrefix ? `${cleanPrefix}/${backupId}/${fileName}` : `${backupId}/${fileName}`;
};

/**
 * Sube y verifica un respaldo cifrado hacia almacenamiento externo sin modificar ni borrar
 * respaldos previos ni eliminar archivos locales.
 */
export const uploadVerifiedExternalBackup = async (
    options: ExternalUploadOptions
): Promise<ExternalUploadResult> => {
    const { backupDir, adapter } = options;
    const remotePrefix = options.remotePrefix ?? 'daily';

    let manifest: BackupManifest;
    try {
        manifest = await validateManifestForRestore(backupDir);
    } catch (err) {
        throw new ExternalBackupUploadError(sanitizeMessage(err));
    }

    if (!manifest.encrypted || manifest.encryptionAlgorithm !== 'AES-256-GCM') {
        throw new ExternalBackupUploadError(
            'Subida rechazada: solo se permiten respaldos cifrados con AES-256-GCM.'
        );
    }

    const safeBackupId = assertSafeBackupId(manifest.backupId);
    const engineRecords = [manifest.engines.postgres, manifest.engines.mongodb].filter(
        (rec): rec is NonNullable<typeof rec> => Boolean(rec)
    );

    const localArtifacts: Array<{
        fileName: string;
        localPath: string;
        expectedSize: number;
        expectedSha256: string;
    }> = [];

    for (const rec of engineRecords) {
        const fileName = rec.encryptedFile || '';
        const localPath = resolveSafeChildPath(backupDir, fileName);
        const actual = await computeFileSha256(localPath);

        if (actual.sizeBytes !== rec.sizeBytes || actual.sha256 !== rec.sha256) {
            throw new ExternalBackupUploadError(
                `El archivo local "${fileName}" fue modificado o no coincide con manifest.json.`
            );
        }

        await assertGcmHeader(localPath, fileName);

        localArtifacts.push({
            fileName,
            localPath,
            expectedSize: actual.sizeBytes,
            expectedSha256: actual.sha256,
        });
    }

    const manifestLocalPath = resolveSafeChildPath(backupDir, 'manifest.json');
    const manifestMeta = await computeFileSha256(manifestLocalPath);
    const manifestRemoteKey = buildRemoteKey(remotePrefix, safeBackupId, 'manifest.json');

    try {
        // Verificar que no exista ni respaldo completo ni parcial previo en el mismo backupId
        if (await adapter.existsRemote(manifestRemoteKey)) {
            throw new ExternalBackupUploadError(
                `Ya existe un respaldo completo en remoto para "${safeBackupId}". Sobrescritura prohibida.`
            );
        }

        for (const art of localArtifacts) {
            const artKey = buildRemoteKey(remotePrefix, safeBackupId, art.fileName);
            if (await adapter.existsRemote(artKey)) {
                throw new ExternalBackupUploadError(
                    `Ya existe un artefacto remoto previo ("${artKey}") para "${safeBackupId}". Respaldo parcial o duplicado detectado; no se sobrescriben archivos previos.`
                );
            }
        }

        // Subir y verificar cada artefacto cifrado ANTES de publicar manifest.json
        const uploadedArtifacts: UploadedArtifactSummary[] = [];
        for (const art of localArtifacts) {
            const remoteKey = buildRemoteKey(remotePrefix, safeBackupId, art.fileName);
            await adapter.uploadFile(art.localPath, remoteKey);

            // Verificación estricta de tamaño + SHA-256 real (nunca ETag)
            const remoteCheck = await adapter.verifyRemoteFile(remoteKey);
            if (!remoteCheck.exists) {
                throw new ExternalBackupUploadError(
                    `Verificación fallida: "${remoteKey}" no existe tras la subida.`
                );
            }
            if (remoteCheck.sizeBytes !== art.expectedSize) {
                throw new ExternalBackupUploadError(
                    `Verificación de tamaño fallida para "${remoteKey}": esperado ${art.expectedSize}, recibido ${remoteCheck.sizeBytes}.`
                );
            }
            if (!remoteCheck.sha256 || remoteCheck.sha256 !== art.expectedSha256) {
                throw new ExternalBackupUploadError(
                    `Verificación SHA-256 fallida para "${remoteKey}". Copia local conservada.`
                );
            }

            uploadedArtifacts.push({
                fileName: art.fileName,
                remoteKey,
                sizeBytes: art.expectedSize,
                sha256: art.expectedSha256,
                verified: true,
            });
        }

        // Publicar manifest.json únicamente después de verificar todos los artefactos
        await adapter.uploadFile(manifestLocalPath, manifestRemoteKey);
        const manifestRemoteCheck = await adapter.verifyRemoteFile(manifestRemoteKey);
        if (
            !manifestRemoteCheck.exists ||
            manifestRemoteCheck.sizeBytes !== manifestMeta.sizeBytes ||
            manifestRemoteCheck.sha256 !== manifestMeta.sha256
        ) {
            throw new ExternalBackupUploadError(
                `Fallo al verificar la publicación final de "${manifestRemoteKey}". Copia local conservada.`
            );
        }

        return {
            backupId: safeBackupId,
            uploadedArtifacts,
            manifestRemoteKey,
            manifestSha256: manifestMeta.sha256,
            safeToPruneLocal: true,
            localFilesPreserved: true,
        };
    } catch (err) {
        if (err instanceof ExternalBackupUploadError) {
            throw err;
        }
        throw new ExternalBackupUploadError(sanitizeMessage(err));
    }
};
