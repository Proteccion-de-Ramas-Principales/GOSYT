import { emailService } from '../services/email.service';
import {
    sanitizeBackupErrorMessage,
    type BackupManifest,
} from './backupManifest';

export interface BackupFailureAlertInput {
    manifest?: BackupManifest | null;
    externalUploadError?: unknown;
    unexpectedError?: unknown;
    recipientEmail?: string;
}

export interface BackupAlertPayload {
    subject: string;
    html: string;
    sanitizedSummary: string;
}

export interface BackupAlertResult {
    attempted: boolean;
    sent: boolean;
    skippedReason?: 'no_failure' | 'missing_recipient' | 'send_failed';
    sanitizedError?: string;
}

const escapeHtml = (value: string): string =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const sanitizeDetail = (raw: unknown): string => {
    const asText =
        raw instanceof Error
            ? raw.message
            : typeof raw === 'string'
              ? raw
              : raw !== undefined && raw !== null
                ? 'Error inesperado durante la operación de respaldo'
                : '';

    if (!asText) return '';

    return sanitizeBackupErrorMessage(asText)
        .replace(/(BACKUP_ENCRYPTION_KEY|RESEND_API_KEY|DATABASE_URL|MONGO_URI|JWT_[A-Z_]*)=([^\s]+)/gi, '$1=***')
        .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer ***');
};

export const shouldSendBackupAlert = (input: BackupFailureAlertInput): boolean => {
    if (input.manifest?.overallStatus === 'failed') {
        return true;
    }
    if (input.externalUploadError !== undefined && input.externalUploadError !== null) {
        return true;
    }
    if (input.unexpectedError !== undefined && input.unexpectedError !== null) {
        return true;
    }
    return false;
};

export const buildBackupAlertPayload = (
    input: BackupFailureAlertInput
): BackupAlertPayload => {
    const manifest = input.manifest;
    const backupId = manifest?.backupId || 'sin-identificador';
    const kind = manifest?.kind || 'coordinated';
    const startedAt = manifest?.startedAt || 'desconocido';
    const finishedAt = manifest?.finishedAt || 'desconocido';

    const pgStatus = manifest?.engines.postgres.status || 'desconocido';
    const pgError = manifest?.engines.postgres.errorMessage
        ? sanitizeDetail(manifest.engines.postgres.errorMessage)
        : '';

    const mongoStatus = manifest?.engines.mongodb?.status || 'no-aplica';
    const mongoError = manifest?.engines.mongodb?.errorMessage
        ? sanitizeDetail(manifest.engines.mongodb.errorMessage)
        : '';

    const externalErr = sanitizeDetail(input.externalUploadError);
    const unexpectedErr = sanitizeDetail(input.unexpectedError);

    const summaryParts = [
        pgError ? `PostgreSQL: ${pgError}` : '',
        mongoError ? `MongoDB: ${mongoError}` : '',
        externalErr ? `Almacenamiento externo: ${externalErr}` : '',
        unexpectedErr ? `Error inesperado: ${unexpectedErr}` : '',
    ].filter(Boolean);

    const sanitizedSummary =
        summaryParts.length > 0
            ? summaryParts.join(' | ')
            : 'Fallo reportado en el manifiesto de respaldo.';

    const subject = `[GOSYT ALERTA] Respaldo fallido (${backupId})`;

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #0f172a;">
            <div style="background: #991b1b; color: #ffffff; padding: 16px 20px; border-radius: 8px 8px 0 0;">
                <h2 style="margin: 0; font-size: 18px;">GOSYT — Alerta de fallo en respaldo</h2>
            </div>
            <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
                <p><strong>Backup ID:</strong> ${escapeHtml(backupId)}</p>
                <p><strong>Tipo:</strong> ${escapeHtml(kind)}</p>
                <p><strong>Inicio (UTC):</strong> ${escapeHtml(startedAt)}</p>
                <p><strong>Fin (UTC):</strong> ${escapeHtml(finishedAt)}</p>
                <p><strong>Estado PostgreSQL:</strong> ${escapeHtml(pgStatus)}${pgError ? ` — ${escapeHtml(pgError)}` : ''}</p>
                <p><strong>Estado MongoDB:</strong> ${escapeHtml(mongoStatus)}${mongoError ? ` — ${escapeHtml(mongoError)}` : ''}</p>
                ${externalErr ? `<p><strong>Almacenamiento externo:</strong> ${escapeHtml(externalErr)}</p>` : ''}
                ${unexpectedErr ? `<p><strong>Detalle adicional:</strong> ${escapeHtml(unexpectedErr)}</p>` : ''}
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
                <p style="font-size: 12px; color: #64748b; margin: 0;">
                    Mensaje generado automáticamente. Las credenciales y cadenas de conexión han sido omitidas por seguridad.
                </p>
            </div>
        </div>
    `.trim();

    return { subject, html, sanitizedSummary };
};

/**
 * Envía una alerta de fallo reutilizando emailService.sendMail() (Resend).
 * Nunca lanza excepciones ni oculta el error original del respaldo.
 */
export const notifyBackupFailureIfNeeded = async (
    input: BackupFailureAlertInput
): Promise<BackupAlertResult> => {
    if (!shouldSendBackupAlert(input)) {
        return { attempted: false, sent: false, skippedReason: 'no_failure' };
    }

    const recipient = (
        input.recipientEmail ||
        process.env.BACKUP_ALERT_EMAIL ||
        process.env.ADMIN_EMAIL ||
        ''
    ).trim();

    if (!recipient) {
        console.warn('⚠️ Alerta de respaldo omitida: destinatario administrativo no configurado.');
        return {
            attempted: false,
            sent: false,
            skippedReason: 'missing_recipient',
        };
    }

    const payload = buildBackupAlertPayload(input);

    try {
        const ok = await emailService.sendMail({
            destinationEmail: recipient,
            subject: payload.subject,
            html: payload.html,
        });

        if (!ok) {
            console.error(
                `⚠️ No se pudo entregar la alerta de respaldo (${input.manifest?.backupId || 'sin-identificador'}).`
            );
            return {
                attempted: true,
                sent: false,
                skippedReason: 'send_failed',
                sanitizedError: 'El proveedor de correo rechazó o no pudo enviar la notificación.',
            };
        }

        return { attempted: true, sent: true };
    } catch (notifyErr) {
        const sanitized = sanitizeDetail(notifyErr) || 'Error enviando notificación de respaldo.';
        console.error(`⚠️ Error al notificar fallo de respaldo: ${sanitized}`);
        return {
            attempted: true,
            sent: false,
            skippedReason: 'send_failed',
            sanitizedError: sanitized,
        };
    }
};
