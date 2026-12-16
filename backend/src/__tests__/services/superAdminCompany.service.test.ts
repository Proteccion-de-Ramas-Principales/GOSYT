import { superAdminCompanyService } from '../../services/postgreSQL/superAdminCompany.service';
import { superAdminRepositoryPg } from '../../repositories/postgreSQL/superAdmin.repository.pg';

jest.mock('../../repositories/postgreSQL/superAdmin.repository.pg', () => ({
    superAdminRepositoryPg: {
        findCompaniesPaginated: jest.fn(),
        findCompanyDetailById: jest.fn(),
    },
}));

describe('SuperAdminCompanyService — Sub-fase A (Listado y Detalle)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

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
