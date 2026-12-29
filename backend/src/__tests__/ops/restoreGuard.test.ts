import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
    computeFileSha256,
    encryptFileAes256Gcm,
    writeBackupManifest,
    type BackupManifest,
} from '../../ops/backupManifest';
import {
    assertIsolatedRestoreTarget,
    assertTargetDatabasesEmpty,
    RestoreGuardError,
    sampleCloudinaryAccessibility,
    validateManifestForRestore,
    validateRestoredIntegrity,
} from '../../ops/restoreGuard';

describe('Restauración protegida en entorno aislado (A3.3.2 Entrega 3)', () => {
    let tempDir: string;

    beforeEach(async () => {
        tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gosyt-restore-test-'));
    });

    afterEach(async () => {
        await fs.promises.rm(tempDir, { recursive: true, force: true });
    });

    it('rechaza production, staging, hosts Railway/Atlas y nombres de BD productivos', () => {
        expect(() =>
            assertIsolatedRestoreTarget({
                targetEnv: 'isolated',
                databaseUrl: 'postgresql://u:p@127.0.0.1:55432/gosyt_isolated',
                confirmTargetDb: 'gosyt_isolated',
                nodeEnv: 'production',
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            assertIsolatedRestoreTarget({
                targetEnv: 'staging',
                databaseUrl: 'postgresql://u:p@127.0.0.1:55432/gosyt_isolated',
                confirmTargetDb: 'gosyt_isolated',
                nodeEnv: 'development',
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            assertIsolatedRestoreTarget({
                targetEnv: 'isolated',
                databaseUrl: 'postgresql://u:p@roundhouse.proxy.rlwy.net:12345/railway',
                confirmTargetDb: 'railway',
                nodeEnv: 'development',
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            assertIsolatedRestoreTarget({
                targetEnv: 'isolated',
                databaseUrl: 'postgresql://u:p@127.0.0.1:55432/gosyt_prod',
                confirmTargetDb: 'gosyt_prod',
                nodeEnv: 'development',
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            assertIsolatedRestoreTarget({
                targetEnv: 'isolated',
                databaseUrl: 'postgresql://u:p@127.0.0.1:55432/gosyt_isolated',
                mongoUri: 'mongodb+srv://u:p@cluster0.abcd.mongodb.net/gosyt',
                confirmTargetDb: 'gosyt_isolated',
                nodeEnv: 'development',
            })
        ).toThrow(RestoreGuardError);

        expect(
            assertIsolatedRestoreTarget({
                targetEnv: 'isolated',
                databaseUrl: 'postgresql://u:p@127.0.0.1:55432/gosyt_restore_isolated',
                mongoUri: 'mongodb://127.0.0.1:27017/gosyt_restore_isolated',
                confirmTargetDb: 'gosyt_restore_isolated',
                nodeEnv: 'development',
            })
        ).toEqual({ pgHost: '127.0.0.1', pgDbName: 'gosyt_restore_isolated' });
    });

    it('rechaza bases o colecciones destino no vacías para evitar sobrescritura', () => {
        expect(() =>
            assertTargetDatabasesEmpty({ pgTableCount: 9, mongoCollectionCount: 0 })
        ).toThrow(RestoreGuardError);
        expect(() =>
            assertTargetDatabasesEmpty({ pgTableCount: 0, mongoCollectionCount: 3 })
        ).toThrow(RestoreGuardError);
        expect(() =>
            assertTargetDatabasesEmpty({ pgTableCount: 0, mongoCollectionCount: 0 })
        ).not.toThrow();
    });

    it('valida integridad post-restauración y falla si falta SequelizeMeta o hay huérfanos', () => {
        expect(() =>
            validateRestoredIntegrity({
                sequelizeMetaCount: 0,
                pendingMigrations: [],
                orphanCounts: {
                    usersWithoutCompany: 0,
                    ordersWithoutCompany: 0,
                    evidencesWithoutOrder: 0,
                    techniciansWithoutRefs: 0,
                },
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            validateRestoredIntegrity({
                sequelizeMetaCount: 1,
                pendingMigrations: [],
                orphanCounts: {
                    usersWithoutCompany: 0,
                    ordersWithoutCompany: 2,
                    evidencesWithoutOrder: 0,
                    techniciansWithoutRefs: 0,
                },
                mongoMessagesWithoutOrderOrCompany: 1,
            })
        ).toThrow(RestoreGuardError);

        expect(() =>
            validateRestoredIntegrity({
                sequelizeMetaCount: 1,
                pendingMigrations: [],
                orphanCounts: {
                    usersWithoutCompany: 0,
                    ordersWithoutCompany: 0,
                    evidencesWithoutOrder: 0,
                    techniciansWithoutRefs: 0,
                },
                mongoMessagesWithoutOrderOrCompany: 0,
            })
        ).not.toThrow();
    });

    it('verifica compatibilidad real de manifest.json + SHA-256 con archivos cifrados AES-256-GCM y rechaza manipulación', async () => {
        const key = 'clave-maestra-aes-256-gcm-gosyt-test';
        const pgPlain = path.join(tempDir, 'pg_raw.dump');
        const pgEnc = path.join(tempDir, 'postgres.dump.enc');
        await fs.promises.writeFile(pgPlain, 'PGDMP_AUTENTICO_DE_PRUEBA', 'utf8');
        const encMeta = await encryptFileAes256Gcm(pgPlain, pgEnc, key);
        await fs.promises.unlink(pgPlain);

        const manifest: BackupManifest = {
            backupId: 'gosyt-test-restore-001',
            kind: 'coordinated',
            startedAt: '2026-12-29T23:00:00.000Z',
            finishedAt: '2026-12-29T23:00:05.000Z',
            storageTarget: 'local',
            storageLocation: tempDir,
            encrypted: true,
            encryptionAlgorithm: 'AES-256-GCM',
            overallStatus: 'success',
            validationStatus: 'verified',
            consistencyNote: 'Test',
            engines: {
                postgres: {
                    status: 'success',
                    startedAt: '2026-12-29T23:00:00.000Z',
                    finishedAt: '2026-12-29T23:00:05.000Z',
                    version: '16.4',
                    file: 'postgres.dump',
                    encryptedFile: 'postgres.dump.enc',
                    sizeBytes: encMeta.sizeBytes,
                    sha256: encMeta.sha256,
                    verified: true,
                },
            },
        };
        await writeBackupManifest(tempDir, manifest);

        const loaded = await validateManifestForRestore(tempDir);
        expect(loaded.backupId).toBe('gosyt-test-restore-001');
        expect((await computeFileSha256(pgEnc)).sha256).toBe(encMeta.sha256);

        // Alterar el archivo cifrado debe ser detectado por SHA-256 antes de intentar descifrar
        await fs.promises.appendFile(pgEnc, Buffer.from([0x01]));
        await expect(validateManifestForRestore(tempDir)).rejects.toThrow('Checksum SHA-256 inválido');
    });

    it('realiza muestreo HTTP HEAD de solo lectura para verificar accesibilidad de recursos Cloudinary', async () => {
        const methodsSeen: string[] = [];
        const server = http.createServer((req, res) => {
            methodsSeen.push(req.method || '');
            if (req.url === '/ok-photo.jpg') {
                res.writeHead(200);
                res.end();
                return;
            }
            res.writeHead(404);
            res.end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        const address = server.address() as { port: number };
        const base = `http://127.0.0.1:${address.port}`;

        try {
            const result = await sampleCloudinaryAccessibility([
                `${base}/ok-photo.jpg`,
                `${base}/missing-photo.jpg`,
            ]);

            expect(methodsSeen).toEqual(['HEAD', 'HEAD']);
            expect(result.checked).toBe(2);
            expect(result.accessible).toBe(1);
            expect(result.failed).toBe(1);
            expect(result.failures[0].status).toBe(404);
        } finally {
            await new Promise<void>((resolve) => server.close(() => resolve()));
        }
    });
});
