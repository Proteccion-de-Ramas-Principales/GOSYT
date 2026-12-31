import {
    assertEncryptionPolicy,
    computeFileSha256,
    decryptFileAes256Gcm,
    encryptFileAes256Gcm,
    sealBackupDirectory,
    type BackupStorageTarget,
} from './backupManifest';

/**
 * Helper CLI para scripts de respaldo en shell.
 * La clave BACKUP_ENCRYPTION_KEY siempre se lee desde process.env (nunca por argumentos).
 */
async function main() {
    const [, , command, ...args] = process.argv;

    if (command === 'check-policy') {
        const storageTarget = (args[0] || 'local') as BackupStorageTarget;
        const result = assertEncryptionPolicy({
            storageTarget,
            nodeEnv: process.env.NODE_ENV,
            encryptionKey: process.env.BACKUP_ENCRYPTION_KEY,
        });
        console.log(JSON.stringify(result));
        return;
    }

    if (command === 'sha256') {
        const filePath = args[0];
        if (!filePath) throw new Error('Uso: sha256 <archivo>');
        const result = await computeFileSha256(filePath);
        console.log(JSON.stringify(result));
        return;
    }

    if (command === 'encrypt') {
        const [inputPath, outputPath] = args;
        const key = process.env.BACKUP_ENCRYPTION_KEY || '';
        if (!inputPath || !outputPath) throw new Error('Uso: encrypt <entrada> <salida>');
        const result = await encryptFileAes256Gcm(inputPath, outputPath, key);
        console.log(JSON.stringify(result));
        return;
    }

    if (command === 'decrypt') {
        const [inputPath, outputPath] = args;
        const key = process.env.BACKUP_ENCRYPTION_KEY || '';
        if (!inputPath || !outputPath) throw new Error('Uso: decrypt <entrada> <salida>');
        await decryptFileAes256Gcm(inputPath, outputPath, key);
        console.log(JSON.stringify({ decrypted: true }));
        return;
    }

    if (command === 'seal') {
        const dirPath = args[0];
        if (!dirPath) throw new Error('Uso: seal <directorio>');
        await sealBackupDirectory(dirPath);
        console.log(JSON.stringify({ sealed: true }));
        return;
    }

    throw new Error(`Comando no reconocido: ${command || '(vacío)'}`);
}

if (require.main === module) {
    main().catch((err) => {
        console.error('❌ Error en backupCryptoCli:', err instanceof Error ? err.message : err);
        process.exitCode = 1;
    });
}
