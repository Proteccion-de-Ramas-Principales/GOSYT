import {
    superAdminRepositoryPg,
    CompanyFilterStatus,
} from '../../repositories/postgreSQL/superAdmin.repository.pg';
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

class SuperAdminCompanyService {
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
}

export const superAdminCompanyService = new SuperAdminCompanyService();
