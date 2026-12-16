import { Op, fn, col } from 'sequelize';
import { CompanyPg } from '../../models/postgreSQL/Company.pg';
import { SubscriptionPg } from '../../models/postgreSQL/Subscription.pg';
import { PlanPg } from '../../models/postgreSQL/Plan.pg';

export type PlanName = 'demo' | 'basic' | 'intermediate' | 'advanced';
export type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'canceled';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { WorkOrderPg } from '../../models/postgreSQL/WorkOrder.pg';
import { WorkOrderTechnicianPg } from '../../models/postgreSQL/WorkOrderTechnician.pg';
import { EvidencePg } from '../../models/postgreSQL/Evidence.pg';
import { NotificationPg } from '../../models/postgreSQL/Notification.pg';
import { PaymentPg } from '../../models/postgreSQL/Payment.pg';
import sequelize from '../../config/dbPostgres';

export type CompanyFilterStatus =
    | 'all'
    | 'trial'
    | 'active'
    | 'expired'
    | 'canceled'
    | 'suspended';

export interface ListCompaniesParams {
    search?: string;
    status?: CompanyFilterStatus;
    page: number;
    limit: number;
}

export interface CompanySummaryRow {
    id: number;
    companyName: string;
    isActive: boolean;
    trialExpiresAt: Date | null;
    createdAt: Date;
    usersCount: number;
    ordersCount: number;
    subscription: {
        id: number;
        status: string;
        expiresAt: Date | null;
        plan: {
            id: number;
            name: string;
            priceMonthly: number;
            maxUsers: number | null;
        } | null;
    } | null;
}

export interface SuperAdminGlobalMetrics {
    totalCompanies: number;
    activeCompanies: number;
    suspendedCompanies: number;
    trialCompanies: number;
    paidActiveCompanies: number;
    expiredSubscriptions: number;
    estimatedMrrUsd: number;
    planDistribution: {
        demo: number;
        basic: number;
        intermediate: number;
        advanced: number;
    };
}

export interface DestroyCascadePgResult {
    companyId: number;
    companyName: string;
    orderIds: number[];
    ownerEmails: string[];
    publicIdsToDelete: string[];
}

export interface CompanyDetailResult {
    company: {
        id: number;
        companyName: string;
        isActive: boolean;
        trialExpiresAt: Date | null;
        createdAt: Date;
    };
    owner: {
        id: number;
        firstName: string;
        firstLastName: string;
        email: string;
        isActive: boolean;
    } | null;
    subscription: CompanySummaryRow['subscription'];
    usersSummary: {
        total: number;
        active: number;
        inactive: number;
        byRole: {
            owner: number;
            jefe: number;
            tecnico: number;
        };
    };
    users: Array<{
        id: number;
        firstName: string;
        firstLastName: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: Date;
    }>;
    ordersSummary: {
        total: number;
        byStatus: Record<string, number>;
    };
    recentPayments: Array<{
        id: number;
        amount: number;
        currency: string;
        status: string;
        paidAt: Date | null;
        createdAt: Date;
        planName: string | null;
    }>;
}

/**
 * Repositorio exclusivo del panel SuperAdmin para consultas globales multiempresa.
 * Nota: No filtra por req.user.companyId porque el SuperAdmin audita todas las empresas.
 */
class SuperAdminRepositoryPg {
    async findCompaniesPaginated(params: ListCompaniesParams): Promise<{
        companies: CompanySummaryRow[];
        total: number;
    }> {
        const whereCompany: Record<string, any> = {};

        if (params.search?.trim()) {
            whereCompany.companyName = { [Op.iLike]: `%${params.search.trim()}%` };
        }

        if (params.status === 'suspended') {
            whereCompany.isActive = false;
        } else if (params.status && params.status !== 'all') {
            // Filtrar empresas activas cuya suscripción coincida con el estado solicitado
            whereCompany.isActive = true;
            const matchingSubs = await SubscriptionPg.findAll({
                attributes: ['companyId'],
                where: { status: params.status },
                raw: true,
            });
            const matchingIds = matchingSubs.map((s) => Number(s.companyId));
            whereCompany.id = { [Op.in]: matchingIds.length > 0 ? matchingIds : [-1] };
        }

        const offset = (params.page - 1) * params.limit;
        const { rows, count } = await CompanyPg.findAndCountAll({
            where: whereCompany,
            limit: params.limit,
            offset,
            order: [['createdAt', 'DESC']],
        });

        if (rows.length === 0) {
            return { companies: [], total: count };
        }

        const companyIds = rows.map((c) => c.id);

        // 3 consultas agrupadas en paralelo para evitar el problema N+1
        const [subscriptions, userCountsRaw, orderCountsRaw] = await Promise.all([
            SubscriptionPg.findAll({
                where: { companyId: { [Op.in]: companyIds } },
                include: [{ model: PlanPg }],
            }),
            UserPg.findAll({
                attributes: ['companyId', [fn('COUNT', col('id')), 'count']],
                where: { companyId: { [Op.in]: companyIds }, isActive: true },
                group: ['companyId'],
                raw: true,
            }) as unknown as Promise<Array<{ companyId: number; count: string }>>,
            WorkOrderPg.findAll({
                attributes: ['companyId', [fn('COUNT', col('id')), 'count']],
                where: { companyId: { [Op.in]: companyIds } },
                group: ['companyId'],
                raw: true,
            }) as unknown as Promise<Array<{ companyId: number; count: string }>>,
        ]);

        const subMap = new Map<number, SubscriptionPg>();
        for (const sub of subscriptions) {
            subMap.set(Number(sub.companyId), sub);
        }

        const userCountMap = new Map<number, number>();
        for (const row of userCountsRaw) {
            userCountMap.set(Number(row.companyId), Number(row.count));
        }

        const orderCountMap = new Map<number, number>();
        for (const row of orderCountsRaw) {
            orderCountMap.set(Number(row.companyId), Number(row.count));
        }

        const companies: CompanySummaryRow[] = rows.map((company) => {
            const sub = subMap.get(company.id) ?? null;
            return {
                id: company.id,
                companyName: company.companyName,
                isActive: company.isActive,
                trialExpiresAt: company.trialExpiresAt,
                createdAt: company.createdAt,
                usersCount: userCountMap.get(company.id) ?? 0,
                ordersCount: orderCountMap.get(company.id) ?? 0,
                subscription: sub
                    ? {
                        id: sub.id,
                        status: sub.status,
                        expiresAt: sub.expiresAt,
                        plan: sub.plan
                            ? {
                                id: sub.plan.id,
                                name: sub.plan.name,
                                priceMonthly: Number(sub.plan.priceMonthly),
                                maxUsers: sub.plan.maxUsers,
                            }
                            : null,
                    }
                    : null,
            };
        });

        return { companies, total: count };
    }

    async findCompanyDetailById(companyId: number): Promise<CompanyDetailResult | null> {
        const company = await CompanyPg.findByPk(companyId);
        if (!company) return null;

        const [subscription, users, ordersByStatusRaw, recentPayments] = await Promise.all([
            SubscriptionPg.findOne({
                where: { companyId },
                include: [{ model: PlanPg }],
            }),
            UserPg.findAll({
                where: { companyId },
                attributes: [
                    'id',
                    'firstName',
                    'firstLastName',
                    'email',
                    'role',
                    'isActive',
                    'createdAt',
                ],
                order: [['role', 'ASC'], ['createdAt', 'ASC']],
            }),
            WorkOrderPg.findAll({
                attributes: ['estado', [fn('COUNT', col('id')), 'count']],
                where: { companyId },
                group: ['estado'],
                raw: true,
            }) as unknown as Promise<Array<{ estado: string; count: string }>>,
            PaymentPg.findAll({
                where: { companyId },
                include: [{ model: PlanPg }],
                order: [['createdAt', 'DESC']],
                limit: 10,
            }),
        ]);

        const owner = users.find((u) => u.role === 'owner') ?? null;
        const ordersByStatus: Record<string, number> = {};
        let totalOrders = 0;
        for (const row of ordersByStatusRaw) {
            const qty = Number(row.count);
            ordersByStatus[row.estado] = qty;
            totalOrders += qty;
        }

        return {
            company: {
                id: company.id,
                companyName: company.companyName,
                isActive: company.isActive,
                trialExpiresAt: company.trialExpiresAt,
                createdAt: company.createdAt,
            },
            owner: owner
                ? {
                    id: owner.id,
                    firstName: owner.firstName,
                    firstLastName: owner.firstLastName,
                    email: owner.email,
                    isActive: owner.isActive,
                }
                : null,
            subscription: subscription
                ? {
                    id: subscription.id,
                    status: subscription.status,
                    expiresAt: subscription.expiresAt,
                    plan: subscription.plan
                        ? {
                            id: subscription.plan.id,
                            name: subscription.plan.name,
                            priceMonthly: Number(subscription.plan.priceMonthly),
                            maxUsers: subscription.plan.maxUsers,
                        }
                        : null,
                }
                : null,
            usersSummary: {
                total: users.length,
                active: users.filter((u) => u.isActive).length,
                inactive: users.filter((u) => !u.isActive).length,
                byRole: {
                    owner: users.filter((u) => u.role === 'owner' && u.isActive).length,
                    jefe: users.filter((u) => u.role === 'jefe' && u.isActive).length,
                    tecnico: users.filter((u) => u.role === 'tecnico' && u.isActive).length,
                },
            },
            users,
            ordersSummary: {
                total: totalOrders,
                byStatus: ordersByStatus,
            },
            recentPayments: recentPayments.map((p) => ({
                id: p.id,
                amount: Number(p.amount),
                currency: p.currency,
                status: p.status,
                paidAt: p.paidAt,
                createdAt: p.createdAt,
                planName: p.plan?.name ?? null,
            })),
        };
    }

    async findCompanyById(companyId: number): Promise<CompanyPg | null> {
        return await CompanyPg.findByPk(companyId);
    }

    async findPlanByName(planName: PlanName): Promise<PlanPg | null> {
        return await PlanPg.findOne({ where: { name: planName } });
    }

    async findSubscriptionByCompanyId(companyId: number): Promise<SubscriptionPg | null> {
        return await SubscriptionPg.findOne({
            where: { companyId },
            include: [{ model: PlanPg }],
        });
    }

    async saveManualSubscription(params: {
        companyId: number;
        planId?: number;
        status?: SubscriptionStatus;
        expiresAt?: Date | null;
    }): Promise<SubscriptionPg | null> {
        const sub = await SubscriptionPg.findOne({ where: { companyId: params.companyId } });
        if (!sub) return null;

        if (params.planId !== undefined) sub.planId = params.planId;
        if (params.status !== undefined) sub.status = params.status;
        if (params.expiresAt !== undefined) sub.expiresAt = params.expiresAt;

        await sub.save();

        return await SubscriptionPg.findOne({
            where: { companyId: params.companyId },
            include: [{ model: PlanPg }],
        });
    }

    async updateCompanyActiveStatus(companyId: number, isActive: boolean): Promise<CompanyPg | null> {
        const company = await CompanyPg.findByPk(companyId);
        if (!company) return null;

        company.isActive = isActive;
        await company.save();
        return company;
    }

    async getGlobalMetrics(): Promise<SuperAdminGlobalMetrics> {
        const [companies, subscriptions] = await Promise.all([
            CompanyPg.findAll({ attributes: ['id', 'isActive'], raw: true }),
            SubscriptionPg.findAll({ include: [{ model: PlanPg }] }),
        ]);

        const activeCompanyIds = new Set(
            companies.filter((c) => c.isActive).map((c) => Number(c.id))
        );

        const metrics: SuperAdminGlobalMetrics = {
            totalCompanies: companies.length,
            activeCompanies: activeCompanyIds.size,
            suspendedCompanies: companies.length - activeCompanyIds.size,
            trialCompanies: 0,
            paidActiveCompanies: 0,
            expiredSubscriptions: 0,
            estimatedMrrUsd: 0,
            planDistribution: { demo: 0, basic: 0, intermediate: 0, advanced: 0 },
        };

        for (const sub of subscriptions) {
            const planName = sub.plan?.name as PlanName | undefined;
            if (planName && planName in metrics.planDistribution) {
                metrics.planDistribution[planName] += 1;
            }

            if (sub.status === 'expired' || sub.status === 'canceled') {
                metrics.expiredSubscriptions += 1;
                continue;
            }

            const isCompanyActive = activeCompanyIds.has(Number(sub.companyId));
            if (!isCompanyActive) continue;

            if (sub.status === 'trial') {
                metrics.trialCompanies += 1;
            } else if (sub.status === 'active') {
                metrics.paidActiveCompanies += 1;
                metrics.estimatedMrrUsd += Number(sub.plan?.priceMonthly ?? 0);
            }
        }

        metrics.estimatedMrrUsd = Number(metrics.estimatedMrrUsd.toFixed(2));
        return metrics;
    }

    /**
     * Elimina una empresa y todos sus registros dependientes en PostgreSQL dentro de una transacción ACID.
     * Orden estricto de hijos a padres para respetar claves foráneas.
     * NOTA: Si en fases futuras se agregan material_requests, expenses o attendances,
     * deben destruirse antes de WorkOrderPg.destroy.
     */
    async destroyCompanyCascade(companyId: number): Promise<DestroyCascadePgResult | null> {
        return await sequelize.transaction(async (t) => {
            const company = await CompanyPg.findByPk(companyId, { transaction: t });
            if (!company) return null;

            const [users, orders] = await Promise.all([
                UserPg.findAll({
                    attributes: ['id', 'email', 'role', 'avatarPublicId'],
                    where: { companyId },
                    transaction: t,
                }),
                WorkOrderPg.findAll({
                    attributes: ['id'],
                    where: { companyId },
                    transaction: t,
                }),
            ]);

            const userIds = users.map((u) => Number(u.id));
            const orderIds = orders.map((o) => Number(o.id));
            const ownerEmails = users
                .filter((u) => u.role === 'owner' && u.email)
                .map((u) => u.email.toLowerCase());
            const avatarPublicIds = users
                .map((u) => u.avatarPublicId)
                .filter((pid): pid is string => Boolean(pid));

            let evidencePublicIds: string[] = [];
            if (orderIds.length > 0) {
                const evidences = await EvidencePg.findAll({
                    attributes: ['publicId'],
                    where: { workOrderId: { [Op.in]: orderIds } },
                    transaction: t,
                });
                evidencePublicIds = evidences
                    .map((e) => e.publicId)
                    .filter((pid): pid is string => Boolean(pid));
            }

            // 1. Notificaciones de usuarios de la empresa
            if (userIds.length > 0) {
                await NotificationPg.destroy({
                    where: { userId: { [Op.in]: userIds } },
                    transaction: t,
                });
            }

            // 2. Evidencias de órdenes de la empresa
            if (orderIds.length > 0) {
                await EvidencePg.destroy({
                    where: { workOrderId: { [Op.in]: orderIds } },
                    transaction: t,
                });
            }

            // 3. Asignaciones técnicas (por orden o usuario)
            const techWhereOr: Array<Record<string, unknown>> = [];
            if (orderIds.length > 0) {
                techWhereOr.push({ workOrderId: { [Op.in]: orderIds } });
            }
            if (userIds.length > 0) {
                techWhereOr.push({ userId: { [Op.in]: userIds } });
            }
            if (techWhereOr.length > 0) {
                await WorkOrderTechnicianPg.destroy({
                    where: { [Op.or]: techWhereOr },
                    transaction: t,
                });
            }

            // 4. Órdenes, pagos, suscripciones, usuarios y finalmente empresa
            await WorkOrderPg.destroy({ where: { companyId }, transaction: t });
            await PaymentPg.destroy({ where: { companyId }, transaction: t });
            await SubscriptionPg.destroy({ where: { companyId }, transaction: t });
            await UserPg.destroy({ where: { companyId }, transaction: t });
            await CompanyPg.destroy({ where: { id: companyId }, transaction: t });

            return {
                companyId,
                companyName: company.companyName,
                orderIds,
                ownerEmails,
                publicIdsToDelete: [...new Set([...avatarPublicIds, ...evidencePublicIds])],
            };
        });
    }
}

export const superAdminRepositoryPg = new SuperAdminRepositoryPg();
