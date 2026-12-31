import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    assertEncryptionPolicy,
    computeFileSha256,
    decryptFileAes256Gcm,
    encryptFileAes256Gcm,
    sanitizeBackupErrorMessage,
    sealBackupDirectory,
    writeBackupManifest,
    type BackupManifest,
} from '../../ops/backupManifest';

describe('Backups: Manifiesto, Checksums y Cifrado AES-256-GCM (A3.3.2 Entrega 2)', () => {
    let tempDir: string;

    beforeEach(async () => {
        tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gosyt-backup-test-'));
    });

    afterEach(async () => {
        // Restaurar permisos de escritura en tempDir antes de limpiar en POSIX
        try {
            await fs.promises.chmod(tempDir, 0o700);
            const entries = await fs.promises.readdir(tempDir);
            for (const entry of entries) {
                await fs.promises.chmod(path.join(tempDir, entry), 0o600);
            }
        } catch {
            // Ignorar si no existe
        }
        await fs.promises.rm(tempDir, { recursive: true, force: true });
    });

    it('exige BACKUP_ENCRYPTION_KEY obligatoria en producción o almacenamiento externo sin fallback silencioso', () => {
        expect(() =>
            assertEncryptionPolicy({ storageTarget: 'external', nodeEnv: 'development', encryptionKey: '' })
        ).toThrow('Cifrado obligatorio');

        expect(() =>
            assertEncryptionPolicy({ storageTarget: 'local', nodeEnv: 'production', encryptionKey: 'corta' })
        ).toThrow('Cifrado obligatorio');

        expect(
            assertEncryptionPolicy({
                storageTarget: 'external',
                nodeEnv: 'production',
                encryptionKey: 'clave-super-segura-de-32-caracteres!',
            })
        ).toEqual({ required: true });

        expect(
            assertEncryptionPolicy({ storageTarget: 'local', nodeEnv: 'development', encryptionKey: '' })
        ).toEqual({ required: false });
    });

    it('cifra con AES-256-GCM, verifica integridad criptográfica y detecta manipulación del archivo', async () => {
        const plainFile = path.join(tempDir, 'ficticio.dump');
        const encFile = path.join(tempDir, 'ficticio.dump.enc');
        const decFile = path.join(tempDir, 'ficticio.dec.dump');
        const key = 'clave-maestra-aes-256-gcm-gosyt-test';

        await fs.promises.writeFile(plainFile, 'PGDMP_CONTENIDO_FICTICIO_GOSYT_2026', 'utf8');

        const encMeta = await encryptFileAes256Gcm(plainFile, encFile, key);
        expect(encMeta.sha256).toMatch(/^[a-f0-9]{64}$/);
        expect(encMeta.sizeBytes).toBeGreaterThan(44);

        const rawEncrypted = await fs.promises.readFile(encFile);
        expect(rawEncrypted.toString('utf8')).not.toContain('PGDMP_CONTENIDO_FICTICIO');

        await decryptFileAes256Gcm(encFile, decFile, key);
        const restored = await fs.promises.readFile(decFile, 'utf8');
        expect(restored).toBe('PGDMP_CONTENIDO_FICTICIO_GOSYT_2026');

        // Manipular 1 byte del archivo cifrado debe fallar la autenticación GCM
        const tampered = Buffer.from(rawEncrypted);
        tampered[tampered.length - 20] ^= 0xff;
        await fs.promises.writeFile(encFile, tampered);

        await expect(decryptFileAes256Gcm(encFile, decFile, key)).rejects.toThrow();
    });

    it('genera salt e iv únicos en cada cifrado y falla sin crear archivo al usar clave incorrecta', async () => {
        const plainFile = path.join(tempDir, 'mismo.dump');
        const enc1 = path.join(tempDir, 'mismo1.dump.enc');
        const enc2 = path.join(tempDir, 'mismo2.dump.enc');
        const wrongOut = path.join(tempDir, 'no_debe_existir.dump');
        const key = 'clave-maestra-aes-256-gcm-gosyt-test';

        await fs.promises.writeFile(plainFile, 'MISMO_CONTENIDO_PARA_PROBAR_SALT_IV', 'utf8');
        await encryptFileAes256Gcm(plainFile, enc1, key);
        await encryptFileAes256Gcm(plainFile, enc2, key);

        const buf1 = await fs.promises.readFile(enc1);
        const buf2 = await fs.promises.readFile(enc2);

        // Header GOSYT_GCM_V1 (12B), salt (12..28), iv (28..40)
        expect(buf1.subarray(0, 12).toString('ascii')).toBe('GOSYT_GCM_V1');
        expect(buf1.subarray(12, 28).equals(buf2.subarray(12, 28))).toBe(false);
        expect(buf1.subarray(28, 40).equals(buf2.subarray(28, 40))).toBe(false);

        await expect(
            decryptFileAes256Gcm(enc1, wrongOut, 'clave-incorrecta-distinta-12345')
        ).rejects.toThrow();
        expect(fs.existsSync(wrongOut)).toBe(false);
    });

    it('sanitiza credenciales y contraseñas antes de persistir mensajes de error en manifest.json', () => {
        const raw =
            'pg_dump failed for postgresql://admin_user:SuperSecret123@db.railway.internal:5432/gosyt PASSWORD=abc123';
        const sanitized = sanitizeBackupErrorMessage(raw);

        expect(sanitized).not.toContain('SuperSecret123');
        expect(sanitized).not.toContain('abc123');
        expect(sanitized).toContain('postgresql://admin_user:***@db.railway.internal:5432/gosyt');
        expect(sanitized).toContain('PASSWORD=***');
    });

    it('registra fallos parciales en manifest.json (ej. PostgreSQL ok y MongoDB fallido) marcando overallStatus=failed', async () => {
        const pgDump = path.join(tempDir, 'postgres.dump');
        await fs.promises.writeFile(pgDump, 'dump-ficticio-pg', 'utf8');
        const pgInfo = await computeFileSha256(pgDump);

        const manifest: BackupManifest = {
            backupId: 'gosyt-20261229T220000Z-test01',
            kind: 'coordinated',
            startedAt: '2026-12-29T22:00:00.000Z',
            finishedAt: '2026-12-29T22:00:12.000Z',
            storageTarget: 'local',
            storageLocation: tempDir,
            encrypted: false,
            encryptionAlgorithm: 'none',
            overallStatus: 'failed',
            validationStatus: 'partial_or_failed',
            consistencyNote:
                'PostgreSQL y MongoDB no comparten transacción distribuida; respaldo parcial no válido para recuperación completa.',
            engines: {
                postgres: {
                    status: 'success',
                    startedAt: '2026-12-29T22:00:00.000Z',
                    finishedAt: '2026-12-29T22:00:06.000Z',
                    version: 'PostgreSQL 16.4',
                    file: 'postgres.dump',
                    sizeBytes: pgInfo.sizeBytes,
                    sha256: pgInfo.sha256,
                    verified: true,
                },
                mongodb: {
                    status: 'failed',
                    startedAt: '2026-12-29T22:00:06.000Z',
                    finishedAt: '2026-12-29T22:00:12.000Z',
                    version: null,
                    file: null,
                    sizeBytes: null,
                    sha256: null,
                    verified: false,
                    errorMessage: sanitizeBackupErrorMessage(
                        'mongodump error connecting mongodb+srv://user:SecretPass@cluster.mongodb.net/gosyt'
                    ),
                },
            },
        };

        const manifestPath = await writeBackupManifest(tempDir, manifest);
        const written = JSON.parse(await fs.promises.readFile(manifestPath, 'utf8')) as BackupManifest;

        expect(written.overallStatus).toBe('failed');
        expect(written.validationStatus).toBe('partial_or_failed');
        expect(written.engines.postgres.status).toBe('success');
        expect(written.engines.mongodb?.status).toBe('failed');
        expect(written.engines.mongodb?.errorMessage).not.toContain('SecretPass');

        await sealBackupDirectory(tempDir);
        expect(fs.existsSync(manifestPath)).toBe(true);
    });
});
