import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
    assertSafeAssetUrl,
    buildSafeCloudinaryRemoteKey,
    loadSyncIndex,
    syncCloudinaryBackups,
    type CloudinaryAssetRef,
} from '../../ops/cloudinaryBackupSync';
import type { ExternalStorageAdapter } from '../../ops/externalBackupUpload';

describe('Sincronización incremental de Cloudinary (A4.2.3)', () => {
    let tempDir: string;
    let indexPath: string;
    let server: http.Server;
    let baseUrl: string;
    let requestLog: string[];

    const createMemoryAdapter = () => {
        const store = new Map<string, Buffer>();

        const adapter: ExternalStorageAdapter = {
            existsRemote: jest.fn(async (keyName) => store.has(keyName)),
            uploadFile: jest.fn(async (localPath, keyName) => {
                store.set(keyName, await fs.promises.readFile(localPath));
            }),
            verifyRemoteFile: jest.fn(async (keyName) => {
                const buf = store.get(keyName);
                if (!buf) return { exists: false, sizeBytes: null, sha256: null };
                return {
                    exists: true,
                    sizeBytes: buf.length,
                    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
                };
            }),
        };

        return { store, adapter };
    };

    beforeAll(async () => {
        requestLog = [];
        server = http.createServer((req, res) => {
            requestLog.push(`${req.method} ${req.url}`);

            if (req.url === '/v100/gosyt/ev_1.jpg') {
                const body = Buffer.from('BINARIO_EVIDENCIA_V100');
                res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': body.length });
                res.end(body);
                return;
            }
            if (req.url === '/v101/gosyt/ev_1.jpg') {
                const body = Buffer.from('BINARIO_EVIDENCIA_V101_MODIFICADA');
                res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': body.length });
                res.end(body);
                return;
            }
            if (req.url === '/v200/users/avatar_1.png') {
                const body = Buffer.from('BINARIO_AVATAR_PNG');
                res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': body.length });
                res.end(body);
                return;
            }
            if (req.url === '/v300/gosyt/leads/doc_1.pdf') {
                const body = Buffer.from('BINARIO_PDF_LEAD');
                res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': body.length });
                res.end(body);
                return;
            }
            if (req.url === '/v400/gosyt/redirect_ssrf.jpg') {
                res.writeHead(302, { Location: 'http://169.254.169.254/latest/meta-data/' });
                res.end();
                return;
            }
            if (req.url === '/v500/gosyt/server_error.jpg') {
                res.writeHead(500);
                res.end('Internal error');
                return;
            }

            res.writeHead(404);
            res.end('Not found');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        const addr = server.address() as { port: number };
        baseUrl = `http://127.0.0.1:${addr.port}`;
    });

    afterAll(async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    });

    beforeEach(async () => {
        requestLog = [];
        tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gosyt-cloud-test-'));
        indexPath = path.join(tempDir, 'cloudinary-index.json');
    });

    afterEach(async () => {
        await fs.promises.rm(tempDir, { recursive: true, force: true });
    });

    it('sincroniza activos de evidencias, usuarios y leads con SHA-256 y omite sin duplicar en segunda corrida', async () => {
        const { store, adapter } = createMemoryAdapter();
        const inventory: CloudinaryAssetRef[] = [
            {
                publicId: 'gosyt/ev_1',
                resourceType: 'image',
                url: `${baseUrl}/v100/gosyt/ev_1.jpg`,
                sourceTable: 'evidences',
                recordId: 1,
                companyId: 7,
            },
            {
                publicId: 'users/avatar_1',
                resourceType: 'image',
                url: `${baseUrl}/v200/users/avatar_1.png`,
                sourceTable: 'users',
                recordId: 2,
                companyId: 7,
            },
            {
                publicId: 'gosyt/leads/doc_1',
                resourceType: 'raw',
                url: `${baseUrl}/v300/gosyt/leads/doc_1.pdf`,
                sourceTable: 'leads',
                recordId: 'lead-1',
            },
        ];

        const first = await syncCloudinaryBackups({
            inventory,
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        expect(first.overallStatus).toBe('success');
        expect(first.downloaded).toBe(3);
        expect(first.skippedUnchanged).toBe(0);
        expect(store.size).toBe(3);
        expect(requestLog).toHaveLength(3);

        // Segunda corrida incremental: 0 peticiones HTTP
        requestLog = [];
        const second = await syncCloudinaryBackups({
            inventory,
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        expect(second.overallStatus).toBe('success');
        expect(second.downloaded).toBe(0);
        expect(second.skippedUnchanged).toBe(3);
        expect(requestLog).toHaveLength(0);
    });

    it('conserva versiones anteriores al modificarse un activo y no borra activos eliminados en el origen', async () => {
        const { store, adapter } = createMemoryAdapter();

        await syncCloudinaryBackups({
            inventory: [
                {
                    publicId: 'gosyt/ev_1',
                    resourceType: 'image',
                    url: `${baseUrl}/v100/gosyt/ev_1.jpg`,
                    sourceTable: 'evidences',
                    recordId: 1,
                },
                {
                    publicId: 'users/avatar_1',
                    resourceType: 'image',
                    url: `${baseUrl}/v200/users/avatar_1.png`,
                    sourceTable: 'users',
                    recordId: 2,
                },
            ],
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        // ev_1 cambia a v101 y avatar_1 desaparece del inventario origen
        const next = await syncCloudinaryBackups({
            inventory: [
                {
                    publicId: 'gosyt/ev_1',
                    resourceType: 'image',
                    url: `${baseUrl}/v101/gosyt/ev_1.jpg`,
                    sourceTable: 'evidences',
                    recordId: 1,
                },
            ],
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        expect(next.downloaded).toBe(1);
        expect(next.modifiedVersionsAdded).toBe(1);
        expect(next.preservedDeletedInOrigin).toBe(1);
        // Ambas versiones (v100 y v101) + avatar_1 siguen en el respaldo secundario
        expect(store.has('cloudinary-mirror/gosyt/ev_1__v100')).toBe(true);
        expect(store.has('cloudinary-mirror/gosyt/ev_1__v101')).toBe(true);
        expect(store.has('cloudinary-mirror/users/avatar_1__v200')).toBe(true);

        const idx = await loadSyncIndex(indexPath);
        expect(idx.assets['users/avatar_1::v200'].status).toBe('missing_in_origin');
    });

    it('maneja activos inaccesibles (404/500) y verificación remota fallida sin perder respaldos previos', async () => {
        const { store, adapter } = createMemoryAdapter();
        const origVerify = (adapter.verifyRemoteFile as jest.Mock).getMockImplementation()!;
        (adapter.verifyRemoteFile as jest.Mock).mockImplementation(async (keyName) => {
            if (keyName.includes('users/avatar_1')) {
                return { exists: true, sizeBytes: 999999, sha256: 'bad' };
            }
            return origVerify(keyName);
        });

        const res = await syncCloudinaryBackups({
            inventory: [
                {
                    publicId: 'gosyt/ev_1',
                    resourceType: 'image',
                    url: `${baseUrl}/v100/gosyt/ev_1.jpg`,
                    sourceTable: 'evidences',
                    recordId: 1,
                },
                {
                    publicId: 'gosyt/missing',
                    resourceType: 'image',
                    url: `${baseUrl}/v999/gosyt/missing.jpg`,
                    sourceTable: 'evidences',
                    recordId: 2,
                },
                {
                    publicId: 'gosyt/err500',
                    resourceType: 'image',
                    url: `${baseUrl}/v500/gosyt/server_error.jpg`,
                    sourceTable: 'evidences',
                    recordId: 3,
                },
                {
                    publicId: 'users/avatar_1',
                    resourceType: 'image',
                    url: `${baseUrl}/v200/users/avatar_1.png`,
                    sourceTable: 'users',
                    recordId: 4,
                },
            ],
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        expect(res.overallStatus).toBe('partial');
        expect(res.downloaded).toBe(1);
        expect(res.failed).toHaveLength(3);
        expect(store.has('cloudinary-mirror/gosyt/ev_1__v100')).toBe(true);
    });

    it('protege contra SSRF, redirecciones inseguras, límite de tamaño y path traversal', async () => {
        expect(() =>
            assertSafeAssetUrl('http://169.254.169.254/latest/meta-data/')
        ).toThrow('Protocolo no permitido');
        expect(() =>
            assertSafeAssetUrl('https://evil.example.com/file.jpg')
        ).toThrow('Host no autorizado');
        expect(() =>
            assertSafeAssetUrl('https://127.0.0.1/file.jpg', { allowedHosts: ['127.0.0.1'] })
        ).toThrow('IP interna');
        expect(() =>
            buildSafeCloudinaryRemoteKey('mirror', '../etc/passwd', '1')
        ).toThrow('traversal rechazado');

        const { adapter } = createMemoryAdapter();
        const res = await syncCloudinaryBackups({
            inventory: [
                {
                    publicId: 'gosyt/redirect_ssrf',
                    resourceType: 'image',
                    url: `${baseUrl}/v400/gosyt/redirect_ssrf.jpg`,
                    sourceTable: 'evidences',
                    recordId: 10,
                },
                {
                    publicId: 'gosyt/too_big',
                    resourceType: 'image',
                    url: `${baseUrl}/v100/gosyt/ev_1.jpg`,
                    sourceTable: 'evidences',
                    recordId: 11,
                },
            ],
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
            maxAssetBytes: 5, // menor que BINARIO_EVIDENCIA_V100
        });

        expect(res.overallStatus).toBe('failed');
        expect(res.failed).toHaveLength(2);
        expect(res.failed[0].reason).toContain('Redirección bloqueada');
        expect(res.failed[1].reason).toContain('tamaño máximo');
    });

    it('aplica control de velocidad (maxAssetsPerRun / delayMs) y recupera progreso tras interrupción', async () => {
        const { adapter } = createMemoryAdapter();
        const inventory: CloudinaryAssetRef[] = [
            {
                publicId: 'gosyt/ev_1',
                resourceType: 'image',
                url: `${baseUrl}/v100/gosyt/ev_1.jpg`,
                sourceTable: 'evidences',
                recordId: 1,
            },
            {
                publicId: 'users/avatar_1',
                resourceType: 'image',
                url: `${baseUrl}/v200/users/avatar_1.png`,
                sourceTable: 'users',
                recordId: 2,
            },
        ];

        // Primera corrida limitada a 1 activo por ejecución
        const run1 = await syncCloudinaryBackups({
            inventory,
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
            maxAssetsPerRun: 1,
            delayMs: 10,
        });

        expect(run1.downloaded).toBe(1);
        expect(run1.stoppedByLimit).toBe(true);

        // Segunda corrida reanuda desde el índice persistido sin volver a descargar ev_1
        requestLog = [];
        const run2 = await syncCloudinaryBackups({
            inventory,
            indexPath,
            adapter,
            allowedHosts: ['127.0.0.1'],
            allowHttpInTest: true,
        });

        expect(run2.skippedUnchanged).toBe(1);
        expect(run2.downloaded).toBe(1);
        expect(run2.stoppedByLimit).toBe(false);
        expect(requestLog).toEqual(['GET /v200/users/avatar_1.png']);
    });
});
