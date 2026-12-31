import { emailService } from '../../services/email.service';
import { notifyBackupFailureIfNeeded } from '../../ops/backupAlert';
import type { BackupManifest } from '../../ops/backupManifest';

describe('Alertas de respaldo fallido (A4.2.1 - backupAlert.ts)', () => {
    const originalEnv = process.env;

    const createBaseManifest = (
        overrides: Partial<BackupManifest> = {}
    ): BackupManifest => ({
        backupId: 'gosyt-20261230T100000Z-a1b2c3d4',
        kind: 'coordinated',
        startedAt: '2026-12-30T10:00:00Z',
        finishedAt: '2026-12-30T10:00:10Z',
        storageTarget: 'external',
        storageLocation: '/backups/gosyt-20261230T100000Z-a1b2c3d4',
        encrypted: true,
        encryptionAlgorithm: 'AES-256-GCM',
        overallStatus: 'success',
        validationStatus: 'verified',
        consistencyNote: 'Nota',
        engines: {
            postgres: {
                status: 'success',
                startedAt: '2026-12-30T10:00:00Z',
                finishedAt: '2026-12-30T10:00:05Z',
                version: '16.14',
                file: 'postgres.dump',
                encryptedFile: 'postgres.dump.enc',
                sizeBytes: 1024,
                sha256: 'abc',
                verified: true,
            },
            mongodb: {
                status: 'success',
                startedAt: '2026-12-30T10:00:05Z',
                finishedAt: '2026-12-30T10:00:10Z',
                version: '4.4.29',
                file: 'mongo.archive.gz',
                encryptedFile: 'mongo.archive.gz.enc',
                sizeBytes: 512,
                sha256: 'def',
                verified: true,
            },
        },
        ...overrides,
    });

    beforeEach(() => {
        jest.restoreAllMocks();
        process.env = {
            ...originalEnv,
            ADMIN_EMAIL: 'ops@gosyt.local',
        };
        delete process.env.BACKUP_ALERT_EMAIL;
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    it('no genera alerta cuando el respaldo es exitoso', async () => {
        const sendSpy = jest.spyOn(emailService, 'sendMail').mockResolvedValue(true);

        const result = await notifyBackupFailureIfNeeded({
            manifest: createBaseManifest({ overallStatus: 'success' }),
        });

        expect(result).toEqual({
            attempted: false,
            sent: false,
            skippedReason: 'no_failure',
        });
        expect(sendSpy).not.toHaveBeenCalled();
    });

    it('genera y envía alerta cuando overallStatus es failed priorizando BACKUP_ALERT_EMAIL', async () => {
        process.env.BACKUP_ALERT_EMAIL = 'alertas-criticas@gosyt.local';
        const sendSpy = jest.spyOn(emailService, 'sendMail').mockResolvedValue(true);

        const failedManifest = createBaseManifest({
            overallStatus: 'failed',
            validationStatus: 'partial_or_failed',
            engines: {
                postgres: {
                    status: 'success',
                    startedAt: '2026-12-30T10:00:00Z',
                    finishedAt: '2026-12-30T10:00:05Z',
                    version: '16.14',
                    file: 'postgres.dump',
                    encryptedFile: 'postgres.dump.enc',
                    sizeBytes: 1024,
                    sha256: 'abc',
                    verified: true,
                },
                mongodb: {
                    status: 'failed',
                    startedAt: '2026-12-30T10:00:05Z',
                    finishedAt: '2026-12-30T10:00:09Z',
                    version: null,
                    file: null,
                    sizeBytes: null,
                    sha256: null,
                    verified: false,
                    errorMessage: 'mongodump timeout',
                },
            },
        });

        const result = await notifyBackupFailureIfNeeded({ manifest: failedManifest });

        expect(result).toEqual({ attempted: true, sent: true });
        expect(sendSpy).toHaveBeenCalledTimes(1);
        expect(sendSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                destinationEmail: 'alertas-criticas@gosyt.local',
                subject: '[GOSYT ALERTA] Respaldo fallido (gosyt-20261230T100000Z-a1b2c3d4)',
            })
        );
    });

    it('conserva el control y no lanza excepción si falla el envío de correo (false o rechazo)', async () => {
        const errLogSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const sendSpy = jest
            .spyOn(emailService, 'sendMail')
            .mockRejectedValueOnce(
                new Error('Resend error Bearer re_secret_token_12345')
            );

        const originalBackupError = new Error('pg_dump failed');
        const resRejected = await notifyBackupFailureIfNeeded({
            unexpectedError: originalBackupError,
        });

        expect(resRejected.attempted).toBe(true);
        expect(resRejected.sent).toBe(false);
        expect(resRejected.skippedReason).toBe('send_failed');
        expect(resRejected.sanitizedError).not.toContain('re_secret_token_12345');
        expect(errLogSpy.mock.calls.flat().join(' ')).not.toContain('re_secret_token_12345');
        expect(errLogSpy.mock.calls.flat().join(' ')).not.toContain('pg_dump failed');

        sendSpy.mockResolvedValueOnce(false);
        const resFalse = await notifyBackupFailureIfNeeded({
            externalUploadError: new Error('Upload failed'),
        });
        expect(resFalse.sent).toBe(false);
        expect(resFalse.skippedReason).toBe('send_failed');
    });

    it('sanitiza URIs, contraseñas, claves y tokens en la alerta generada', async () => {
        const sendSpy = jest.spyOn(emailService, 'sendMail').mockResolvedValue(true);

        await notifyBackupFailureIfNeeded({
            externalUploadError: new Error(
                'Falló subida con postgresql://admin:MiPass999@db.railway.internal:5432/gosyt BACKUP_ENCRYPTION_KEY=ClaveSecreta99 Bearer token_abc_123'
            ),
        });

        const sentHtml = sendSpy.mock.calls[0][0].html || '';
        expect(sentHtml).not.toContain('MiPass999');
        expect(sentHtml).not.toContain('ClaveSecreta99');
        expect(sentHtml).not.toContain('token_abc_123');
        expect(sentHtml).toContain('postgresql://admin:***@db.railway.internal:5432/gosyt');
    });

    it('maneja de forma segura la ausencia de variables de entorno de destinatario', async () => {
        delete process.env.ADMIN_EMAIL;
        delete process.env.BACKUP_ALERT_EMAIL;
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        const sendSpy = jest.spyOn(emailService, 'sendMail').mockResolvedValue(true);

        const result = await notifyBackupFailureIfNeeded({
            unexpectedError: new Error('SecretPasswordEnError123'),
        });

        expect(result).toEqual({
            attempted: false,
            sent: false,
            skippedReason: 'missing_recipient',
        });
        expect(sendSpy).not.toHaveBeenCalled();
        expect(warnSpy.mock.calls.flat().join(' ')).not.toContain('SecretPasswordEnError123');
    });

    it('maneja errores inesperados no estándar sin manifest y envía alerta sanitizada', async () => {
        const sendSpy = jest.spyOn(emailService, 'sendMail').mockResolvedValue(true);

        const result = await notifyBackupFailureIfNeeded({
            unexpectedError: { code: 'UNKNOWN' },
        });

        expect(result).toEqual({ attempted: true, sent: true });
        expect(sendSpy).toHaveBeenCalledTimes(1);
        expect(sendSpy.mock.calls[0][0].html).toContain(
            'Error inesperado durante la operación de respaldo'
        );
    });
});
