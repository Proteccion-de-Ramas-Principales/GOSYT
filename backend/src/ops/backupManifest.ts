import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type BackupEngineStatus = 'success' | 'failed' | 'skipped';
export type BackupStorageTarget = 'local' | 'external';

export interface EngineBackupRecord {
    status: BackupEngineStatus;
    startedAt: string;
    finishedAt: string;
    version: string | null;
    dbName?: string | null;
    file: string | null;
    encryptedFile?: string | null;
    sizeBytes: number | null;
    sha256: string | null;
    verified: boolean;
    errorMessage?: string | null;
}

export interface BackupManifest {
    backupId: string;
    kind: 'coordinated' | 'pre-migrate';
    startedAt: string;
    finishedAt: string;
    storageTarget: BackupStorageTarget;
    storageLocation: string;
    encrypted: boolean;
    encryptionAlgorithm: 'AES-256-GCM' | 'none';
    overallStatus: 'success' | 'failed';
    validationStatus: 'verified' | 'partial_or_failed';
    consistencyNote: string;
    engines: {
        postgres: EngineBackupRecord;
        mongodb?: EngineBackupRecord;
    };
}

const MAGIC_HEADER = Buffer.from('GOSYT_GCM_V1', 'ascii'); // 12 bytes: identifica versión 1 + AES-256-GCM + scrypt
const SALT_BYTES = 16;
const IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;
const KEY_BYTES = 32;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;
const MIN_ENCRYPTION_KEY_LENGTH = 16;

/**
 * Elimina credenciales embebidas en URIs o variables sensibles antes de guardar mensajes de error.
 */
export const sanitizeBackupErrorMessage = (message: string): string => {
    if (!message) return 'Error desconocido';
    return message
        .replace(/([a-zA-Z0-9+.-]+:\/\/[^:\s/@]+:)([^@\s]+)(@)/g, '$1***$3')
        .replace(/(PASSWORD|SECRET|KEY|TOKEN)=([^\s]+)/gi, '$1=***');
};

/**
 * Exige cifrado autenticado obligatorio en producción o cuando el destino es almacenamiento externo.
 */
export const assertEncryptionPolicy = (params: {
    storageTarget: BackupStorageTarget;
    nodeEnv?: string;
    encryptionKey?: string;
}): { required: boolean } => {
    const normalizedEnv = (params.nodeEnv || '').trim().toLowerCase();
    const required = params.storageTarget === 'external' || normalizedEnv === 'production';

    if (required) {
        if (!params.encryptionKey || params.encryptionKey.trim().length < MIN_ENCRYPTION_KEY_LENGTH) {
            throw new Error(
                `Cifrado obligatorio: BACKUP_ENCRYPTION_KEY debe estar definida (mínimo ${MIN_ENCRYPTION_KEY_LENGTH} caracteres) para destino "${params.storageTarget}" o entorno "${normalizedEnv || 'production'}".`
            );
        }
    }

    return { required };
};

export const computeFileSha256 = async (
    filePath: string
): Promise<{ sha256: string; sizeBytes: number }> => {
    const stat = await fs.promises.stat(filePath);
    return new Promise((resolve, reject) => {
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(filePath);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('error', reject);
        stream.on('end', () => {
            resolve({
                sha256: hash.digest('hex'),
                sizeBytes: stat.size,
            });
        });
    });
};

/**
 * Cifra un archivo usando AES-256-GCM (cifrado autenticado).
 * Formato: [MAGIC 12B][SALT 16B][IV 12B][CIPHERTEXT ...][AUTH_TAG 16B]
 * Nunca expone la clave en argumentos ni en disco.
 */
export const encryptFileAes256Gcm = async (
    inputPath: string,
    outputPath: string,
    encryptionKey: string
): Promise<{ sha256: string; sizeBytes: number }> => {
    if (!encryptionKey || encryptionKey.trim().length < MIN_ENCRYPTION_KEY_LENGTH) {
        throw new Error(
            `BACKUP_ENCRYPTION_KEY inválida (mínimo ${MIN_ENCRYPTION_KEY_LENGTH} caracteres).`
        );
    }

    const salt = crypto.randomBytes(SALT_BYTES);
    const iv = crypto.randomBytes(IV_BYTES);
    const derivedKey = crypto.scryptSync(encryptionKey, salt, KEY_BYTES, SCRYPT_PARAMS);
    const cipher = crypto.createCipheriv('aes-256-gcm', derivedKey, iv);

    const plaintext = await fs.promises.readFile(inputPath);
    const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const payload = Buffer.concat([MAGIC_HEADER, salt, iv, encrypted, authTag]);
    await fs.promises.writeFile(outputPath, payload, { mode: 0o600 });

    return computeFileSha256(outputPath);
};

/**
 * Descifra y verifica integridad criptográfica (AuthTag) de un archivo cifrado con AES-256-GCM.
 */
export const decryptFileAes256Gcm = async (
    inputPath: string,
    outputPath: string,
    encryptionKey: string
): Promise<void> => {
    const payload = await fs.promises.readFile(inputPath);
    const minLength = MAGIC_HEADER.length + SALT_BYTES + IV_BYTES + AUTH_TAG_BYTES;
    if (payload.length < minLength) {
        throw new Error('Archivo cifrado corrupto o incompleto.');
    }

    const magic = payload.subarray(0, MAGIC_HEADER.length);
    if (!magic.equals(MAGIC_HEADER)) {
        throw new Error('Formato de archivo cifrado no reconocido.');
    }

    let offset = MAGIC_HEADER.length;
    const salt = payload.subarray(offset, offset + SALT_BYTES);
    offset += SALT_BYTES;
    const iv = payload.subarray(offset, offset + IV_BYTES);
    offset += IV_BYTES;
    const authTag = payload.subarray(payload.length - AUTH_TAG_BYTES);
    const ciphertext = payload.subarray(offset, payload.length - AUTH_TAG_BYTES);

    const derivedKey = crypto.scryptSync(encryptionKey, salt, KEY_BYTES, SCRYPT_PARAMS);
    const decipher = crypto.createDecipheriv('aes-256-gcm', derivedKey, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    await fs.promises.writeFile(outputPath, decrypted, { mode: 0o600 });
};

/**
 * Escribe manifest.json garantizando permisos restrictivos (0o700 dir, 0o600 archivo)
 * incluso ante respaldos parciales o fallidos.
 */
export const writeBackupManifest = async (
    backupDir: string,
    manifest: BackupManifest
): Promise<string> => {
    await fs.promises.mkdir(backupDir, { recursive: true, mode: 0o700 });
    try {
        await fs.promises.chmod(backupDir, 0o700);
    } catch {
        // En Windows chmod puede ser no-op parcial; se mantiene seguro en POSIX
    }

    const manifestPath = path.join(backupDir, 'manifest.json');
    const serialized = JSON.stringify(manifest, null, 2);
    await fs.promises.writeFile(manifestPath, serialized, { encoding: 'utf8', mode: 0o600 });

    return manifestPath;
};

/**
 * Sella los archivos y el directorio como solo lectura (0o400/0o500 en POSIX)
 * una vez declarado completo el manifiesto.
 */
export const sealBackupDirectory = async (backupDir: string): Promise<void> => {
    const entries = await fs.promises.readdir(backupDir, { withFileTypes: true });
    for (const entry of entries) {
        if (entry.isFile()) {
            try {
                await fs.promises.chmod(path.join(backupDir, entry.name), 0o400);
            } catch {
                // Ignorar en sistemas sin soporte POSIX completo
            }
        }
    }
    try {
        await fs.promises.chmod(backupDir, 0o500);
    } catch {
        // Ignorar en sistemas sin soporte POSIX completo
    }
};
