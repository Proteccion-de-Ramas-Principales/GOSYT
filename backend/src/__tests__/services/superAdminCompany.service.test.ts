import { superAdminCompanyService } from '../../services/postgreSQL/superAdminCompany.service';
import { superAdminRepositoryPg } from '../../repositories/postgreSQL/superAdmin.repository.pg';
import { SuperAdminAuditLogModel } from '../../models/mongoDB/superAdminAuditLog.model';
import { ChatMessage } from '../../models/mongoDB/message';
import { LeadModel } from '../../models/mongoDB/lead.model';
import { deleteImage } from '../../services/postgreSQL/cloudinay.service';

jest.mock('../../repositories/postgreSQL/superAdmin.repository.pg', () => ({
    superAdminRepositoryPg: {
        findCompaniesPaginated: jest.fn(),
        findCompanyDetailById: jest.fn(),
        findCompanyById: jest.fn(),
        findPlanByName: jest.fn(),
        findSubscriptionByCompanyId: jest.fn(),
        saveManualSubscription: jest.fn(),
        updateCompanyActiveStatus: jest.fn(),
        getGlobalMetrics: jest.fn(),
        destroyCompanyCascade: jest.fn(),
    },
}));

jest.mock('../../models/mongoDB/superAdminAuditLog.model', () => ({
    SuperAdminAuditLogModel: {
        create: jest.fn().mockResolvedValue({}),
    },
}));

jest.mock('../../models/mongoDB/message', () => ({
    ChatMessage: {
        deleteMany: jest.fn().mockResolvedValue({ deletedCount: 4 }),
    },
}));

jest.mock('../../models/mongoDB/lead.model', () => ({
    LeadModel: {
        deleteMany: jest.fn().mockResolvedValue({ deletedCount: 1 }),
    },
}));

jest.mock('../../services/postgreSQL/cloudinay.service', () => ({
    deleteImage: jest.fn().mockResolvedValue({ result: 'ok' }),
}));

describe('SuperAdminCompanyService — Sub-fase A y B', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Sub-fase A: Listado y Detalle', () => {
        it('SA-A01: lista empresas con paginación normalizada y totalPages calculado', async () => {
            (superAdminRepositoryPg.findCompaniesPaginated as jest.Mock).mockResolvedValue({
                companies: [
                    {
                        id: 1,
                        companyName: 'GOSYT Demo Company',
                        isActive: true,
                        usersCount: 4,
                        ordersCount: 12,
                    },
                ],
                total: 25,
            });

            const res = await superAdminCompanyService.listCompanies({
                search: 'Demo',
                status: 'trial',
                page: 2,
                limit: 10,
            });

            expect(superAdminRepositoryPg.findCompaniesPaginated).toHaveBeenCalledWith({
                search: 'Demo',
                status: 'trial',
                page: 2,
                limit: 10,
            });
            expect(res.success).toBe(true);
            expect(res.data?.companies).toHaveLength(1);
            expect(res.data?.pagination).toEqual({
                total: 25,
                page: 2,
                limit: 10,
                totalPages: 3,
            });
        });

        it('SA-A02: si envían status desconocido cae a "all" y limita page/limit a rangos seguros', async () => {
            (superAdminRepositoryPg.findCompaniesPaginated as jest.Mock).mockResolvedValue({
                companies: [],
                total: 0,
            });

            await superAdminCompanyService.listCompanies({
                status: 'hacker_status',
                page: -3,
                limit: 999,
            });

            expect(superAdminRepositoryPg.findCompaniesPaginated).toHaveBeenCalledWith({
                search: undefined,
                status: 'all',
                page: 1,
                limit: 50,
            });
        });

        it('SA-A03: devuelve el detalle de una empresa existente', async () => {
            (superAdminRepositoryPg.findCompanyDetailById as jest.Mock).mockResolvedValue({
                company: { id: 5, companyName: 'Taller Norte' },
                usersSummary: { total: 3, active: 3, inactive: 0 },
            });

            const res = await superAdminCompanyService.getCompanyDetail(5);
            expect(res.success).toBe(true);
            expect(res.data?.companyDetail).toBeDefined();
        });

        it('SA-A04: lanza BadRequest si el ID es inválido y NotFound si no existe', async () => {
            await expect(superAdminCompanyService.getCompanyDetail(0)).rejects.toThrow('ID de empresa inválido');

            (superAdminRepositoryPg.findCompanyDetailById as jest.Mock).mockResolvedValue(null);
            await expect(superAdminCompanyService.getCompanyDetail(999)).rejects.toThrow('Empresa no encontrada');
        });
    });

    describe('Sub-fase B: Planes manuales y Suspensión', () => {
        const actor = { id: 1, role: 'superadmin', companyId: 1 };

        it('SA-B01: asigna plan manual y extiende días guardando auditoría', async () => {
            const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
            (superAdminRepositoryPg.findCompanyById as jest.Mock).mockResolvedValue({
                id: 8,
                companyName: 'Mantenimiento Sur',
            });
            (superAdminRepositoryPg.findSubscriptionByCompanyId as jest.Mock).mockResolvedValue({
                id: 12,
                status: 'trial',
                expiresAt: futureDate,
                plan: { id: 1, name: 'demo' },
            });
            (superAdminRepositoryPg.findPlanByName as jest.Mock).mockResolvedValue({
                id: 3,
                name: 'intermediate',
            });
            (superAdminRepositoryPg.saveManualSubscription as jest.Mock).mockResolvedValue({
                id: 12,
                status: 'active',
                expiresAt: new Date(futureDate.getTime() + 30 * 24 * 60 * 60 * 1000),
                plan: { id: 3, name: 'intermediate' },
            });

            const res = await superAdminCompanyService.updateManualSubscription(
                8,
                {
                    planName: 'intermediate',
                    status: 'active',
                    extendDays: 30,
                    reason: 'Pago por transferencia bancaria',
                },
                actor
            );

            expect(res.success).toBe(true);
            expect(superAdminRepositoryPg.saveManualSubscription).toHaveBeenCalledWith(
                expect.objectContaining({
                    companyId: 8,
                    planId: 3,
                    status: 'active',
                })
            );
            expect(SuperAdminAuditLogModel.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    action: 'MANUAL_SUBSCRIPTION',
                    targetCompanyId: 8,
                    reason: 'Pago por transferencia bancaria',
                })
            );
        });

        it('SA-B02: rechaza cambios vacíos o extendDays inválido', async () => {
            (superAdminRepositoryPg.findCompanyById as jest.Mock).mockResolvedValue({
                id: 8,
                companyName: 'Mantenimiento Sur',
            });
            (superAdminRepositoryPg.findSubscriptionByCompanyId as jest.Mock).mockResolvedValue({
                id: 12,
                status: 'trial',
                expiresAt: null,
            });

            await expect(
                superAdminCompanyService.updateManualSubscription(8, {}, actor)
            ).rejects.toThrow('Debes enviar al menos un cambio');

            await expect(
                superAdminCompanyService.updateManualSubscription(8, { extendDays: -5 }, actor)
            ).rejects.toThrow('extendDays debe ser un número mayor a 0');
        });

        it('SA-B03: impide que el superadmin suspenda su propia empresa', async () => {
            await expect(
                superAdminCompanyService.toggleCompanyStatus(1, false, actor)
            ).rejects.toThrow('No puedes suspender o desactivar tu propia empresa');
        });

        it('SA-B04: suspende otra empresa y registra auditoría', async () => {
            (superAdminRepositoryPg.updateCompanyActiveStatus as jest.Mock).mockResolvedValue({
                id: 9,
                companyName: 'Cliente Mora',
                isActive: false,
            });

            const res = await superAdminCompanyService.toggleCompanyStatus(
                9,
                false,
                actor,
                'Incumplimiento de pago'
            );

            expect(res.success).toBe(true);
            expect(res.message).toContain('suspendida');
            expect(SuperAdminAuditLogModel.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    action: 'TOGGLE_COMPANY_STATUS',
                    targetCompanyId: 9,
                    reason: 'Incumplimiento de pago',
                })
            );
        });
    });

    describe('Sub-fase C: Métricas globales y MRR', () => {
        it('SA-C01: devuelve métricas globales y MRR estimado desde el repositorio', async () => {
            (superAdminRepositoryPg.getGlobalMetrics as jest.Mock).mockResolvedValue({
                totalCompanies: 10,
                activeCompanies: 8,
                suspendedCompanies: 2,
                trialCompanies: 4,
                paidActiveCompanies: 4,
                expiredSubscriptions: 1,
                estimatedMrrUsd: 240,
                planDistribution: { demo: 4, basic: 2, intermediate: 1, advanced: 1 },
            });

            const res = await superAdminCompanyService.getGlobalMetrics();
            expect(res.success).toBe(true);
            expect(res.data?.companyMetrics?.estimatedMrrUsd).toBe(240);
            expect(res.data?.companyMetrics?.totalCompanies).toBe(10);
        });
    });

    describe('Sub-fase D: Destrucción total en cascada', () => {
        const actor = { id: 1, role: 'superadmin', companyId: 1 };

        it('SA-D01: impide destruir la propia empresa del superadmin', async () => {
            await expect(
                superAdminCompanyService.destroyCompany(1, 'GOSYT Demo Company', actor)
            ).rejects.toThrow('No puedes eliminar tu propia empresa');
            expect(superAdminRepositoryPg.destroyCompanyCascade).not.toHaveBeenCalled();
        });

        it('SA-D02: rechaza si confirmName no coincide exactamente con companyName', async () => {
            (superAdminRepositoryPg.findCompanyById as jest.Mock).mockResolvedValue({
                id: 14,
                companyName: 'Empresa Prueba SAS',
            });

            await expect(
                superAdminCompanyService.destroyCompany(14, 'Empresa Incorrecta', actor)
            ).rejects.toThrow('El nombre de confirmación no coincide');
            expect(superAdminRepositoryPg.destroyCompanyCascade).not.toHaveBeenCalled();
        });

        it('SA-D03: destruye en PG, limpia MongoDB y Cloudinary y guarda auditoría', async () => {
            (superAdminRepositoryPg.findCompanyById as jest.Mock).mockResolvedValue({
                id: 14,
                companyName: 'Empresa Prueba SAS',
            });
            (superAdminRepositoryPg.destroyCompanyCascade as jest.Mock).mockResolvedValue({
                companyId: 14,
                companyName: 'Empresa Prueba SAS',
                orderIds: [101, 102],
                ownerEmails: ['owner@prueba.com'],
                publicIdsToDelete: ['users/avatar1', 'evidences/img2'],
            });

            const res = await superAdminCompanyService.destroyCompany(
                14,
                'Empresa Prueba SAS',
                actor,
                'Cuenta de pruebas cerrada'
            );

            expect(res.success).toBe(true);
            expect(ChatMessage.deleteMany).toHaveBeenCalledWith({
                $or: [{ companyId: 14 }, { orderId: { $in: [101, 102] } }],
            });
            expect(LeadModel.deleteMany).toHaveBeenCalledWith({
                email: { $in: ['owner@prueba.com'] },
            });
            expect(deleteImage).toHaveBeenCalledTimes(2);
            expect(SuperAdminAuditLogModel.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    action: 'COMPANY_DESTROYED',
                    targetCompanyId: 14,
                    reason: 'Cuenta de pruebas cerrada',
                })
            );
            expect(res.data?.destroySummary?.warnings).toEqual([]);
        });

        it('SA-D04: si falla MongoDB después del commit PG, reporta warning sin romper', async () => {
            (superAdminRepositoryPg.findCompanyById as jest.Mock).mockResolvedValue({
                id: 15,
                companyName: 'Empresa Fallo Mongo',
            });
            (superAdminRepositoryPg.destroyCompanyCascade as jest.Mock).mockResolvedValue({
                companyId: 15,
                companyName: 'Empresa Fallo Mongo',
                orderIds: [],
                ownerEmails: [],
                publicIdsToDelete: [],
            });
            (ChatMessage.deleteMany as jest.Mock).mockRejectedValueOnce(new Error('Mongo timeout'));

            const res = await superAdminCompanyService.destroyCompany(15, 'Empresa Fallo Mongo', actor);
            expect(res.success).toBe(true);
            expect(res.data?.destroySummary?.warnings).toHaveLength(1);
        });
    });
});
