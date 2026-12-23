import { EvidenceEtapa, EvidencePg } from '../../models/postgreSQL/Evidence.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { evidenceRepositoryPg } from '../../repositories/postgreSQL/evidence.repository';
import {
    deleteResourceFromCloudinary,
    uploadBufferToCloudinary,
} from './cloudinay.service';
import { BadRequest, Forbidden, NotFound } from '../../utils/httpError';
import {
    IEvidenceResponse,
    IEvidenceSummaryResponse,
    responseBuilder,
} from '../../utils/responseBuilder';
import { isRoleTecnico } from '../../utils/validators';
import { getIO } from '../../sockets/socketServer';

const ALLOWED_ETAPAS: EvidenceEtapa[] = [
    'acta_vecindad',
    'antes',
    'durante',
    'despues',
    'general',
];

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
]);

const MAX_FILES_PER_UPLOAD = 5;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function emitOrderEvidenceEvent(orderId: number, event: string, payload: Record<string, unknown>) {
    try {
        getIO().to(`order_${orderId}`).emit(event, payload);
    } catch {
        // Socket.io puede no estar inicializado en pruebas unitarias
    }
}

function emitCompanyEvidenceAlert(companyId: number, payload: Record<string, unknown>) {
    try {
        getIO().to(`company_${companyId}`).emit('evidence:new_alert', payload);
    } catch {
        // Socket.io puede no estar inicializado en pruebas unitarias
    }
}

function toIsoDateOnly(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function getIsoWeekKey(dateStr: string): string {
    const d = new Date(`${dateStr}T00:00:00Z`);
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function resolvePeriodRange(period?: string): { fromDate?: string; toDate?: string } {
    const today = new Date();
    const todayStr = toIsoDateOnly(today);

    if (period === 'day') {
        return { fromDate: todayStr, toDate: todayStr };
    }
    if (period === 'week') {
        const start = new Date(today);
        start.setUTCDate(start.getUTCDate() - 6);
        return { fromDate: toIsoDateOnly(start), toDate: todayStr };
    }
    if (period === 'month') {
        const monthStart = `${todayStr.slice(0, 7)}-01`;
        return { fromDate: monthStart, toDate: todayStr };
    }
    return {};
}

function mapEvidence(item: EvidencePg, fallbackUser?: UserPg): IEvidenceResponse {
    const uploader = item.user || fallbackUser;
    const uploaderName = uploader
        ? [uploader.firstName, uploader.firstLastName].filter(Boolean).join(' ').trim() ||
          `Usuario #${item.uploadedBy}`
        : `Usuario #${item.uploadedBy}`;

    return {
        id: item.id,
        companyId: item.companyId,
        workOrderId: item.workOrderId,
        uploadedBy: item.uploadedBy,
        uploaderName,
        uploaderRole: uploader?.role,
        url: item.url,
        publicId: item.publicId,
        tipo: item.tipo,
        etapa: item.etapa,
        comentario: item.comentario ?? null,
        evidenceDate: item.evidenceDate,
        fileName: item.fileName ?? null,
        mimeType: item.mimeType,
        sizeBytes: item.sizeBytes,
        createdAt: item.createdAt,
    };
}

function buildEvidenceSummary(items: IEvidenceResponse[]): IEvidenceSummaryResponse {
    const byEtapa: Record<EvidenceEtapa, number> = {
        acta_vecindad: 0,
        antes: 0,
        durante: 0,
        despues: 0,
        general: 0,
    };
    const dayCounts: Record<string, number> = {};
    const weekCounts: Record<string, number> = {};
    const monthCounts: Record<string, number> = {};

    for (const item of items) {
        if (item.etapa in byEtapa) {
            byEtapa[item.etapa] += 1;
        }
        const dateStr = String(item.evidenceDate || toIsoDateOnly(new Date(item.createdAt))).slice(0, 10);
        dayCounts[dateStr] = (dayCounts[dateStr] || 0) + 1;

        const weekKey = getIsoWeekKey(dateStr);
        weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;

        const monthKey = dateStr.slice(0, 7);
        monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1;
    }

    return {
        total: items.length,
        byEtapa,
        byDay: Object.entries(dayCounts)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, count]) => ({ date, count })),
        byWeek: Object.entries(weekCounts)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([week, count]) => ({ week, count })),
        byMonth: Object.entries(monthCounts)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([month, count]) => ({ month, count })),
    };
}

class EvidenceServicePg {
    private async ensureOrderAccess(orderId: number, user: UserPg) {
        if (!Number.isInteger(orderId) || orderId <= 0) {
            throw BadRequest('ID de orden inválido.');
        }

        const order = await workOrderRepository.findById(orderId, user.companyId);
        if (!order) {
            throw NotFound('Orden de trabajo no encontrada para tu empresa.');
        }

        if (isRoleTecnico(user.role)) {
            const isAssigned =
                order.tecnicos?.some((t) => Number(t.id) === Number(user.id)) ||
                Number(order.liderId) === Number(user.id);
            if (!isAssigned) {
                throw Forbidden('No tienes permiso para acceder a las evidencias de esta orden.');
            }
        }

        return order;
    }

    async listEvidences(params: {
        orderId: number;
        user: UserPg;
        period?: string;
        etapa?: string;
    }) {
        await this.ensureOrderAccess(params.orderId, params.user);

        const etapa =
            params.etapa && ALLOWED_ETAPAS.includes(params.etapa as EvidenceEtapa)
                ? (params.etapa as EvidenceEtapa)
                : undefined;
        const { fromDate, toDate } = resolvePeriodRange(params.period);

        const rows = await evidenceRepositoryPg.findByOrderAndCompany(
            params.orderId,
            params.user.companyId,
            { etapa, fromDate, toDate }
        );

        const evidences = rows.map((row) => mapEvidence(row));
        const evidenceSummary = buildEvidenceSummary(evidences);

        return responseBuilder(true, 'Evidencias cargadas correctamente.', {
            evidences,
            evidenceSummary,
        });
    }

    async uploadEvidences(params: {
        orderId: number;
        user: UserPg;
        files?: Express.Multer.File[];
        etapa?: string;
        comentario?: string;
        evidenceDate?: string;
    }) {
        const order = await this.ensureOrderAccess(params.orderId, params.user);

        const files = params.files || [];
        if (files.length === 0) {
            throw BadRequest('Debes adjuntar al menos una foto o PDF.');
        }
        if (files.length > MAX_FILES_PER_UPLOAD) {
            throw BadRequest(`Máximo ${MAX_FILES_PER_UPLOAD} archivos por envío.`);
        }

        const etapa = (params.etapa?.trim() || 'general') as EvidenceEtapa;
        if (!ALLOWED_ETAPAS.includes(etapa)) {
            throw BadRequest('Etapa de evidencia inválida.');
        }

        const comentario = params.comentario?.trim() || null;
        if (comentario && comentario.length > 500) {
            throw BadRequest('El comentario no puede superar los 500 caracteres.');
        }

        const rawDate = params.evidenceDate?.trim();
        const evidenceDate =
            rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
                ? rawDate
                : toIsoDateOnly(new Date());

        for (const file of files) {
            if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
                throw BadRequest(
                    `Formato no permitido (${file.originalname}). Solo se aceptan JPG, PNG, WEBP o PDF.`
                );
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                throw BadRequest(
                    `El archivo ${file.originalname} supera el límite de 10 MB.`
                );
            }
        }

        const folder = `gosyt/company_${params.user.companyId}/order_${params.orderId}`;
        const recordsToCreate = [];

        for (const file of files) {
            const isPdf = file.mimetype === 'application/pdf';
            const uploaded = await uploadBufferToCloudinary(
                file.buffer,
                folder,
                isPdf ? 'raw' : 'image'
            );

            recordsToCreate.push({
                companyId: params.user.companyId,
                workOrderId: params.orderId,
                uploadedBy: params.user.id,
                url: uploaded.secure_url,
                publicId: uploaded.public_id,
                tipo: isPdf ? ('documento' as const) : ('foto' as const),
                etapa,
                comentario,
                evidenceDate,
                fileName: file.originalname || null,
                mimeType: file.mimetype,
                sizeBytes: file.size,
            });
        }

        const created = await evidenceRepositoryPg.createMany(recordsToCreate);
        const mapped = created.map((item) => mapEvidence(item, params.user));

        emitOrderEvidenceEvent(params.orderId, 'evidence:created', {
            orderId: params.orderId,
            evidences: mapped,
        });

        const actorName =
            [params.user.firstName, params.user.firstLastName]
                .filter(Boolean)
                .join(' ')
                .trim() || params.user.email;

        emitCompanyEvidenceAlert(params.user.companyId, {
            orderId: params.orderId,
            numeroOrden: order.numeroOrden || `ORD-${params.orderId}`,
            actorId: params.user.id,
            actorName,
            actorRole: params.user.role,
            count: mapped.length,
            etapa,
        });

        return responseBuilder(
            true,
            mapped.length === 1
                ? 'Evidencia subida correctamente.'
                : `${mapped.length} evidencias subidas correctamente.`,
            { evidences: mapped }
        );
    }

    async deleteEvidence(params: {
        orderId: number;
        evidenceId: number;
        user: UserPg;
    }) {
        await this.ensureOrderAccess(params.orderId, params.user);

        if (!Number.isInteger(params.evidenceId) || params.evidenceId <= 0) {
            throw BadRequest('ID de evidencia inválido.');
        }

        const existing = await evidenceRepositoryPg.findByIdAndCompany(
            params.evidenceId,
            params.user.companyId
        );
        if (!existing || Number(existing.workOrderId) !== Number(params.orderId)) {
            throw NotFound('Evidencia no encontrada en esta orden.');
        }

        if (
            isRoleTecnico(params.user.role) &&
            Number(existing.uploadedBy) !== Number(params.user.id)
        ) {
            throw Forbidden('Solo puedes eliminar las evidencias que tú mismo subiste.');
        }

        try {
            await deleteResourceFromCloudinary(
                existing.publicId,
                existing.tipo === 'documento' ? 'raw' : 'image'
            );
        } catch (err) {
            console.warn('No se pudo eliminar recurso en Cloudinary:', err);
        }

        await evidenceRepositoryPg.deleteById(params.evidenceId, params.user.companyId);

        emitOrderEvidenceEvent(params.orderId, 'evidence:deleted', {
            orderId: params.orderId,
            evidenceId: params.evidenceId,
        });

        return responseBuilder(true, 'Evidencia eliminada correctamente.');
    }
}

export const evidenceServicePg = new EvidenceServicePg();
