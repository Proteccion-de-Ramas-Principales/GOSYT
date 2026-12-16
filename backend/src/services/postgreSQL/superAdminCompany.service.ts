import {
    superAdminRepositoryPg,
    CompanyFilterStatus,
    PlanName,
    SubscriptionStatus,
} from '../../repositories/postgreSQL/superAdmin.repository.pg';
import { SuperAdminAuditLogModel } from '../../models/mongoDB/superAdminAuditLog.model';
import { ChatMessage } from '../../models/mongoDB/message';
import { LeadModel } from '../../models/mongoDB/lead.model';
import { deleteImage } from './cloudinay.service';
import { BadRequest, NotFound } from '../../utils/httpError';
import { responseBuilder } from '../../utils/responseBuilder';

const VALID_STATUS_FILTERS: CompanyFilterStatus[] = [
    'all',
    'trial',
    'active',
    'expired',
    'canceled',
    'suspended',
];

const VALID_PLANS: PlanName[] = ['demo', 'basic', 'intermediate', 'advanced'];
const VALID_SUB_STATUSES: SubscriptionStatus[] = ['trial', 'active', 'expired', 'canceled'];

export interface UpdateManualSubscriptionDTO {
    planName?: PlanName;
    status?: SubscriptionStatus;
    extendDays?: number;
    expiresAt?: string | null;
    reason?: string;
}

class SuperAdminCompanyService {
    private async recordAuditLog(params: {
        actorId: number;
        actorRole: string;
        action: 'MANUAL_SUBSCRIPTION' | 'TOGGLE_COMPANY_STATUS' | 'COMPANY_DESTROYED';
        targetCompanyId: number;
        targetCompanyName: string;
        reason?: string;
        details?: Record<string, unknown>;
    }) {
        try {
            await SuperAdminAuditLogModel.create(params);
        } catch (err) {
            // La auditoría en MongoDB no debe revertir una operación ya confirmada en PostgreSQL
            console.warn('⚠️ No se pudo guardar el log de auditoría SuperAdmin:', err);
        }
    }

    /**
     * Lista las empresas registradas con paginación, búsqueda y filtro por estado.
     */
    async listCompanies(query: {
        search?: string;
        status?: string;
        page?: number;
        limit?: number;
    }) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
        const rawStatus = (query.status || 'all') as CompanyFilterStatus;
        const status: CompanyFilterStatus = VALID_STATUS_FILTERS.includes(rawStatus)
            ? rawStatus
            : 'all';

        const { companies, total } = await superAdminRepositoryPg.findCompaniesPaginated({
            search: query.search,
            status,
            page,
            limit,
        });

        const totalPages = Math.max(1, Math.ceil(total / limit));

        return responseBuilder(true, 'Empresas obtenidas correctamente', {
            companies,
            pagination: {
                total,
                page,
                limit,
                totalPages,
            },
        });
    }

    /**
     * Obtiene el detalle completo de una empresa (dueño, suscripción, usuarios, órdenes y pagos).
     */
    async getCompanyDetail(companyId: number) {
        if (!Number.isInteger(companyId) || companyId <= 0) {
            throw BadRequest('ID de empresa inválido');
        }

        const detail = await superAdminRepositoryPg.findCompanyDetailById(companyId);
        if (!detail) {
            throw NotFound('Empresa no encontrada');
        }

        return responseBuilder(true, 'Detalle de empresa obtenido', {
            companyDetail: detail,
        });
    }

    /**
     * Asigna manualmente un plan, cambia el estado o extiende días de vigencia sin pasar por Stripe.
     */
    async updateManualSubscription(
        companyId: number,
        payload: UpdateManualSubscriptionDTO,
        actor: { id: number; role: string }
    ) {
        if (!Number.isInteger(companyId) || companyId <= 0) {
            throw BadRequest('ID de empresa inválido');
        }

        const company = await superAdminRepositoryPg.findCompanyById(companyId);
        if (!company) {
            throw NotFound('Empresa no encontrada');
        }

        const currentSub = await superAdminRepositoryPg.findSubscriptionByCompanyId(companyId);
        if (!currentSub) {
            throw NotFound('Suscripción de la empresa no encontrada');
        }

        let targetPlanId: number | undefined;
        if (payload.planName !== undefined) {
            if (!VALID_PLANS.includes(payload.planName)) {
                throw BadRequest('Plan inválido');
            }
            const plan = await superAdminRepositoryPg.findPlanByName(payload.planName);
            if (!plan) {
                throw NotFound(`Plan '${payload.planName}' no encontrado en base de datos`);
            }
            targetPlanId = plan.id;
        }

        if (payload.status !== undefined && !VALID_SUB_STATUSES.includes(payload.status)) {
            throw BadRequest('Estado de suscripción inválido');
        }

        let nextExpiresAt: Date | null | undefined;
        if (payload.extendDays !== undefined) {
            const days = Number(payload.extendDays);
            if (!Number.isFinite(days) || days <= 0 || days > 3650) {
                throw BadRequest('extendDays debe ser un número mayor a 0 y menor o igual a 3650');
            }
            const now = new Date();
            const currentExp = currentSub.expiresAt ? new Date(currentSub.expiresAt) : now;
            const baseDate = currentExp > now ? currentExp : now;
            nextExpiresAt = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
        } else if (payload.expiresAt !== undefined) {
            if (payload.expiresAt === null) {
                nextExpiresAt = null;
            } else {
                const parsed = new Date(payload.expiresAt);
                if (Number.isNaN(parsed.getTime())) {
                    throw BadRequest('Fecha de vencimiento inválida');
                }
                nextExpiresAt = parsed;
            }
        }

        if (
            targetPlanId === undefined &&
            payload.status === undefined &&
            nextExpiresAt === undefined
        ) {
            throw BadRequest('Debes enviar al menos un cambio (plan, estado o días/fecha)');
        }

        const updatedSub = await superAdminRepositoryPg.saveManualSubscription({
            companyId,
            planId: targetPlanId,
            status: payload.status,
            expiresAt: nextExpiresAt,
        });

        await this.recordAuditLog({
            actorId: actor.id,
            actorRole: actor.role,
            action: 'MANUAL_SUBSCRIPTION',
            targetCompanyId: company.id,
            targetCompanyName: company.companyName,
            reason: payload.reason?.trim() || undefined,
            details: {
                previousPlan: currentSub.plan?.name ?? null,
                newPlan: updatedSub?.plan?.name ?? null,
                previousStatus: currentSub.status,
                newStatus: updatedSub?.status ?? null,
                previousExpiresAt: currentSub.expiresAt,
                newExpiresAt: updatedSub?.expiresAt ?? null,
                extendDays: payload.extendDays ?? null,
            },
        });

        return responseBuilder(true, 'Suscripción actualizada manualmente', {
            subscription: updatedSub,
        });
    }

    /**
     * Suspende o reactiva una empresa (CompanyPg.isActive).
     * Protege contra auto-suspensión de la empresa del propio SuperAdmin.
     */
    async toggleCompanyStatus(
        companyId: number,
        isActive: boolean,
        actor: { id: number; role: string; companyId: number },
        reason?: string
    ) {
        if (!Number.isInteger(companyId) || companyId <= 0) {
            throw BadRequest('ID de empresa inválido');
        }
        if (typeof isActive !== 'boolean') {
            throw BadRequest('El campo isActive debe ser booleano');
        }
        if (companyId === Number(actor.companyId)) {
            throw BadRequest('No puedes suspender o desactivar tu propia empresa');
        }

        const updated = await superAdminRepositoryPg.updateCompanyActiveStatus(companyId, isActive);
        if (!updated) {
            throw NotFound('Empresa no encontrada');
        }

        await this.recordAuditLog({
            actorId: actor.id,
            actorRole: actor.role,
            action: 'TOGGLE_COMPANY_STATUS',
            targetCompanyId: updated.id,
            targetCompanyName: updated.companyName,
            reason: reason?.trim() || undefined,
            details: { isActive },
        });

        return responseBuilder(
            true,
            isActive ? 'Empresa reactivada correctamente' : 'Empresa suspendida correctamente',
            { company: updated }
        );
    }

    /**
     * Calcula los KPIs globales del SaaS (total empresas, activas vs demo, MRR y distribución de planes).
     */
    async getGlobalMetrics() {
        const metrics = await superAdminRepositoryPg.getGlobalMetrics();
        return responseBuilder(true, 'Métricas globales obtenidas', {
            companyMetrics: metrics,
        });
    }

    /**
     * Destruye completamente una empresa en cascada:
     * 1) Valida confirmName exacto y protege la propia empresa del SuperAdmin.
     * 2) Ejecuta transacción ACID en PostgreSQL (hijos -> padres).
     * 3) Tras commit, limpia MongoDB (chatmessages + lead del owner) y Cloudinary.
     * 4) Registra auditoría irreversible en superadmin_audit_logs.
     */
    async destroyCompany(
        companyId: number,
        confirmName: string | undefined,
        actor: { id: number; role: string; companyId: number },
        reason?: string
    ) {
        if (!Number.isInteger(companyId) || companyId <= 0) {
            throw BadRequest('ID de empresa inválido');
        }
        if (companyId === Number(actor.companyId)) {
            throw BadRequest('No puedes eliminar tu propia empresa');
        }
        if (!confirmName?.trim()) {
            throw BadRequest('Debes escribir el nombre exacto de la empresa para confirmar');
        }

        const company = await superAdminRepositoryPg.findCompanyById(companyId);
        if (!company) {
            throw NotFound('Empresa no encontrada');
        }
        if (confirmName.trim() !== company.companyName.trim()) {
            throw BadRequest('El nombre de confirmación no coincide con el de la empresa');
        }

        const pgResult = await superAdminRepositoryPg.destroyCompanyCascade(companyId);
        if (!pgResult) {
            throw NotFound('Empresa no encontrada');
        }

        const warnings: string[] = [];

        // Limpieza en MongoDB (fuera de transacción PG)
        try {
            const chatFilter =
                pgResult.orderIds.length > 0
                    ? { $or: [{ companyId }, { orderId: { $in: pgResult.orderIds } }] }
                    : { companyId };
            await ChatMessage.deleteMany(chatFilter);

            if (pgResult.ownerEmails.length > 0) {
                await LeadModel.deleteMany({ email: { $in: pgResult.ownerEmails } });
            }
        } catch (mongoErr) {
            console.error(
                `⚠️ Falló limpieza en MongoDB tras destruir empresa ${companyId}:`,
                mongoErr
            );
            warnings.push('La empresa fue eliminada de PostgreSQL, pero falló la limpieza parcial en MongoDB.');
        }

        // Limpieza de avatares y evidencias en Cloudinary
        let deletedCloudAssets = 0;
        if (pgResult.publicIdsToDelete.length > 0) {
            const results = await Promise.allSettled(
                pgResult.publicIdsToDelete.map((publicId) => deleteImage(publicId))
            );
            const failed = results.filter((r) => r.status === 'rejected').length;
            deletedCloudAssets = results.length - failed;
            if (failed > 0) {
                warnings.push(`No se pudieron eliminar ${failed} archivos en Cloudinary.`);
            }
        }

        await this.recordAuditLog({
            actorId: actor.id,
            actorRole: actor.role,
            action: 'COMPANY_DESTROYED',
            targetCompanyId: companyId,
            targetCompanyName: pgResult.companyName,
            reason: reason?.trim() || undefined,
            details: {
                deletedOrders: pgResult.orderIds.length,
                deletedCloudAssets,
                ownerEmailsCleaned: pgResult.ownerEmails,
                warnings,
            },
        });

        return responseBuilder(true, `Empresa "${pgResult.companyName}" eliminada permanentemente`, {
            destroySummary: {
                companyId,
                companyName: pgResult.companyName,
                deletedOrders: pgResult.orderIds.length,
                deletedCloudAssets,
                warnings,
            },
        });
    }
}

export const superAdminCompanyService = new SuperAdminCompanyService();
