import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    encryptFileAes256Gcm,
    writeBackupManifest,
    type BackupManifest,
} from '../../ops/backupManifest';
import {
    ExternalBackupUploadError,
    resolveSafeChildPath,
    uploadVerifiedExternalBackup,
    type ExternalStorageAdapter,
} from '../../ops/externalBackupUpload';

describe('Subida y verificación de respaldos externos (A4.2.2)', () => {
    let tempDir: string;
    let backupDir: string;
    const key = 'clave-maestra-aes-256-gcm-a422-test';

    const buildValidBackup = async (backupId = 'gosyt-20261230T110000Z-a4220001') => {
        const dir = path.join(tempDir, backupId);
        await fs.promises.mkdir(dir, { recursive: true });

        const pgRaw = path.join(tempDir, 'pg_raw.dump');
        const mongoRaw = path.join(tempDir, 'mongo_raw.archive.gz');
        await fs.promises.writeFile(pgRaw, 'PGDMP_CONTENIDO_A422', 'utf8');
        await fs.promises.writeFile(mongoRaw, 'MONGO_CONTENIDO_A422', 'utf8');

        const pgEncName = 'postgres.dump.enc';
        const mongoEncName = 'mongo.archive.gz.enc';
        const pgMeta = await encryptFileAes256Gcm(pgRaw, path.join(dir, pgEncName), key);
        const mongoMeta = await encryptFileAes256Gcm(mongoRaw, path.join(dir, mongoEncName), key);
        await fs.promises.unlink(pgRaw);
        await fs.promises.unlink(mongoRaw);

        const manifest: BackupManifest = {
            backupId,
            kind: 'coordinated',
            startedAt: '2026-12-30T11:00:00Z',
            finishedAt: '2026-12-30T11:00:08Z',
            storageTarget: 'external',
            storageLocation: dir,
            encrypted: true,
            encryptionAlgorithm: 'AES-256-GCM',
            overallStatus: 'success',
            validationStatus: 'verified',
            consistencyNote: 'Test A4.2.2',
            engines: {
                postgres: {
                    status: 'success',
                    startedAt: '2026-12-30T11:00:00Z',
                    finishedAt: '2026-12-30T11:00:04Z',
                    version: '16.14',
                    file: 'postgres.dump',
                    encryptedFile: pgEncName,
                    sizeBytes: pgMeta.sizeBytes,
                    sha256: pgMeta.sha256,
                    verified: true,
                },
                mongodb: {
                    status: 'success',
                    startedAt: '2026-12-30T11:00:04Z',
                    finishedAt: '2026-12-30T11:00:08Z',
                    version: '4.4.29',
                    dbName: 'gosyt_test',
                    file: 'mongo.archive.gz',
                    encryptedFile: mongoEncName,
                    sizeBytes: mongoMeta.sizeBytes,
                    sha256: mongoMeta.sha256,
                    verified: true,
                },
            },
        };

        await writeBackupManifest(dir, manifest);
        return { dir, manifest };
    };

    const createMemoryRemoteAdapter = () => {
        const store = new Map<string, Buffer>();
        const uploadOrder: string[] = [];

        const adapter: ExternalStorageAdapter = {
            existsRemote: jest.fn(async (keyName) => store.has(keyName)),
            uploadFile: jest.fn(async (localPath, keyName) => {
                uploadOrder.push(keyName);
                const data = await fs.promises.readFile(localPath);
                store.set(keyName, data);
            }),
            verifyRemoteFile: jest.fn(async (keyName) => {
                const buf = store.get(keyName);
                if (!buf) {
                    return { exists: false, sizeBytes: null, sha256: null };
                }
                const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
                return { exists: true, sizeBytes: buf.length, sha256 };
            }),
        };

        return { store, uploadOrder, adapter };
    };

    beforeEach(async () => {
        tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gosyt-a422-test-'));
        const built = await buildValidBackup();
        backupDir = built.dir;
    });

    afterEach(async () => {
        await fs.promises.rm(tempDir, { recursive: true, force: true });
    });

    it('1. Subida completa y verificada publica manifest.json al final y conserva archivos locales', async () => {
        const { adapter, uploadOrder, store } = createMemoryRemoteAdapter();

        const res = await uploadVerifiedExternalBackup({
            backupDir,
            adapter,
            remotePrefix: 'daily',
        });

        expect(res.safeToPruneLocal).toBe(true);
        expect(res.localFilesPreserved).toBe(true);
        expect(res.uploadedArtifacts).toHaveLength(2);
        expect(uploadOrder).toEqual([
            'daily/gosyt-20261230T110000Z-a4220001/postgres.dump.enc',
            'daily/gosyt-20261230T110000Z-a4220001/mongo.archive.gz.enc',
            'daily/gosyt-20261230T110000Z-a4220001/manifest.json',
        ]);
        expect(store.size).toBe(3);
        expect(fs.existsSync(path.join(backupDir, 'postgres.dump.enc'))).toBe(true);
        expect(fs.existsSync(path.join(backupDir, 'manifest.json'))).toBe(true);
    });

    it('2. Subida interrumpida conserva copia local y no publica manifest.json', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        let calls = 0;
        (adapter.uploadFile as jest.Mock).mockImplementation(async (localPath, keyName) => {
            calls += 1;
            if (calls === 2) {
                throw new Error('Stream interrupted during transfer');
            }
            store.set(keyName, await fs.promises.readFile(localPath));
        });

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow(ExternalBackupUploadError);

        expect(store.has('daily/gosyt-20261230T110000Z-a4220001/manifest.json')).toBe(false);
        expect(fs.existsSync(path.join(backupDir, 'postgres.dump.enc'))).toBe(true);
    });

    it('3. Archivo remoto corrupto (tamaño distinto) falla verificación y conserva copia local', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        (adapter.uploadFile as jest.Mock).mockImplementation(async (_localPath, keyName) => {
            store.set(keyName, Buffer.from('TRUNCADO'));
        });

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Verificación de tamaño fallida');

        expect(store.has('daily/gosyt-20261230T110000Z-a4220001/manifest.json')).toBe(false);
        expect(fs.existsSync(path.join(backupDir, 'postgres.dump.enc'))).toBe(true);
    });

    it('4. Credenciales del bucket inválidas falla y sanitiza secretos', async () => {
        const { adapter } = createMemoryRemoteAdapter();
        (adapter.existsRemote as jest.Mock).mockRejectedValue(
            new Error('InvalidAccessKeyId AWS_SECRET_ACCESS_KEY=SuperSecretBucketKey99 Bearer tok_123')
        );

        let captured: Error | undefined;
        try {
            await uploadVerifiedExternalBackup({ backupDir, adapter });
        } catch (err) {
            captured = err as Error;
        }

        expect(captured).toBeInstanceOf(ExternalBackupUploadError);
        expect(captured?.message).not.toContain('SuperSecretBucketKey99');
        expect(captured?.message).not.toContain('tok_123');
        expect(fs.existsSync(path.join(backupDir, 'postgres.dump.enc'))).toBe(true);
    });

    it('5. Error de conexión aborta limpiamente y conserva copia local', async () => {
        const { adapter } = createMemoryRemoteAdapter();
        (adapter.uploadFile as jest.Mock).mockRejectedValue(new Error('ECONNRESET remote socket'));

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('ECONNRESET');
        expect(fs.existsSync(path.join(backupDir, 'mongo.archive.gz.enc'))).toBe(true);
    });

    it('6. Fallo de verificación SHA-256 (mismo tamaño, hash distinto) rechaza y conserva copia local', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        (adapter.verifyRemoteFile as jest.Mock).mockImplementation(async (keyName) => {
            const buf = store.get(keyName)!;
            return {
                exists: true,
                sizeBytes: buf.length,
                sha256: '0'.repeat(64),
            };
        });

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Verificación SHA-256 fallida');
        expect(store.has('daily/gosyt-20261230T110000Z-a4220001/manifest.json')).toBe(false);
    });

    it('7. Impide sobrescribir o borrar respaldos anteriores ya existentes en remoto', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        store.set(
            'daily/gosyt-20261230T110000Z-a4220001/manifest.json',
            Buffer.from('{"existing":true}')
        );

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Sobrescritura prohibida');
        expect(adapter.uploadFile).not.toHaveBeenCalled();
    });

    it('8. Rechaza manifiesto ausente o inválido (overallStatus=failed)', async () => {
        const { adapter } = createMemoryRemoteAdapter();
        const emptyDir = path.join(tempDir, 'sin-manifest');
        await fs.promises.mkdir(emptyDir, { recursive: true });

        await expect(
            uploadVerifiedExternalBackup({ backupDir: emptyDir, adapter })
        ).rejects.toThrow('No existe manifest.json');

        const manifestPath = path.join(backupDir, 'manifest.json');
        const parsed = JSON.parse(await fs.promises.readFile(manifestPath, 'utf8'));
        parsed.overallStatus = 'failed';
        await fs.promises.writeFile(manifestPath, JSON.stringify(parsed));

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Respaldo no apto');
    });

    it('9. Rechaza archivo local modificado después de generar manifest.json o sin cabecera GOSYT_GCM_V1', async () => {
        const { adapter } = createMemoryRemoteAdapter();
        const pgEncPath = path.join(backupDir, 'postgres.dump.enc');
        await fs.promises.appendFile(pgEncPath, Buffer.from([0xaa]));

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Checksum SHA-256 inválido');

        // Reemplazar cabecera GOSYT_GCM_V1 y actualizar manifest manualmente -> debe fallar por formato GCM
        const fakePlain = path.join(backupDir, 'postgres.dump.enc');
        await fs.promises.writeFile(fakePlain, 'SIN_CABECERA_GCM_VALIDA_123456', 'utf8');
        const sha = crypto.createHash('sha256').update('SIN_CABECERA_GCM_VALIDA_123456').digest('hex');
        const manifestPath = path.join(backupDir, 'manifest.json');
        const m = JSON.parse(await fs.promises.readFile(manifestPath, 'utf8'));
        m.engines.postgres.sha256 = sha;
        m.engines.postgres.sizeBytes = Buffer.byteLength('SIN_CABECERA_GCM_VALIDA_123456');
        await fs.promises.writeFile(manifestPath, JSON.stringify(m));

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('GOSYT_GCM_V1');
    });

    it('10. Verifica orden estricto: manifest.json no se publica hasta verificar todos los artefactos', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        const origVerify = (adapter.verifyRemoteFile as jest.Mock).getMockImplementation()!;
        (adapter.verifyRemoteFile as jest.Mock).mockImplementation(async (keyName) => {
            if (keyName.endsWith('mongo.archive.gz.enc')) {
                expect(store.has('daily/gosyt-20261230T110000Z-a4220001/manifest.json')).toBe(false);
            }
            return origVerify(keyName);
        });

        const res = await uploadVerifiedExternalBackup({ backupDir, adapter });
        expect(res.manifestRemoteKey).toBe('daily/gosyt-20261230T110000Z-a4220001/manifest.json');
    });

    it('11. Fallo al publicar el manifest.json final falla explícitamente y conserva copia local', async () => {
        const { adapter } = createMemoryRemoteAdapter();
        const origUpload = (adapter.uploadFile as jest.Mock).getMockImplementation()!;
        (adapter.uploadFile as jest.Mock).mockImplementation(async (localPath, keyName) => {
            if (keyName.endsWith('manifest.json')) {
                throw new Error('Error publicando manifest final');
            }
            return origUpload(localPath, keyName);
        });

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Error publicando manifest final');
        expect(fs.existsSync(path.join(backupDir, 'manifest.json'))).toBe(true);
    });

    it('12. Reintento ante respaldo parcial previo en remoto aborta sin sobrescribir artefactos', async () => {
        const { adapter, store } = createMemoryRemoteAdapter();
        store.set(
            'daily/gosyt-20261230T110000Z-a4220001/postgres.dump.enc',
            Buffer.from('parcial-previo')
        );

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('Respaldo parcial o duplicado detectado');
        expect(adapter.uploadFile).not.toHaveBeenCalled();
    });

    it('13. Protege contra rutas manipuladas o path traversal en artefactos y backupId', async () => {
        expect(() => resolveSafeChildPath(backupDir, '../secreto.enc')).toThrow(
            ExternalBackupUploadError
        );
        expect(() => resolveSafeChildPath(backupDir, '/etc/passwd')).toThrow(
            ExternalBackupUploadError
        );

        const { adapter } = createMemoryRemoteAdapter();
        const manifestPath = path.join(backupDir, 'manifest.json');
        const m = JSON.parse(await fs.promises.readFile(manifestPath, 'utf8'));
        m.backupId = '../otro-dir';
        await fs.promises.writeFile(manifestPath, JSON.stringify(m));

        await expect(
            uploadVerifiedExternalBackup({ backupDir, adapter })
        ).rejects.toThrow('backupId inválido');
    });
});
