import { Op } from 'sequelize';
import { EvidenceEtapa, EvidencePg, EvidenceTipo } from '../../models/postgreSQL/Evidence.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';

export interface CreateEvidenceRecordInput {
    companyId: number;
    workOrderId: number;
    uploadedBy: number;
    url: string;
    publicId: string;
    tipo: EvidenceTipo;
    etapa: EvidenceEtapa;
    comentario: string | null;
    evidenceDate: string;
    fileName: string | null;
    mimeType: string;
    sizeBytes: number;
}

export interface FindEvidenceFilters {
    etapa?: EvidenceEtapa;
    fromDate?: string;
    toDate?: string;
}

class EvidenceRepositoryPg {
    async createMany(records: CreateEvidenceRecordInput[]): Promise<EvidencePg[]> {
        return await EvidencePg.bulkCreate(records as unknown as Array<Record<string, unknown>>);
    }

    async findByOrderAndCompany(
        workOrderId: number,
        companyId: number,
        filters?: FindEvidenceFilters
    ): Promise<EvidencePg[]> {
        const where: Record<string, unknown> = { workOrderId, companyId };

        if (filters?.etapa) {
            where.etapa = filters.etapa;
        }
        if (filters?.fromDate && filters?.toDate) {
            where.evidenceDate = { [Op.between]: [filters.fromDate, filters.toDate] };
        } else if (filters?.fromDate) {
            where.evidenceDate = { [Op.gte]: filters.fromDate };
        } else if (filters?.toDate) {
            where.evidenceDate = { [Op.lte]: filters.toDate };
        }

        return await EvidencePg.findAll({
            where,
            include: [
                {
                    model: UserPg,
                    attributes: ['id', 'firstName', 'firstLastName', 'role'],
                },
            ],
            order: [
                ['evidenceDate', 'DESC'],
                ['createdAt', 'DESC'],
            ],
        });
    }

    async findByIdAndCompany(id: number, companyId: number): Promise<EvidencePg | null> {
        return await EvidencePg.findOne({
            where: { id, companyId },
            include: [
                {
                    model: UserPg,
                    attributes: ['id', 'firstName', 'firstLastName', 'role'],
                },
            ],
        });
    }

    async deleteById(id: number, companyId: number): Promise<number> {
        return await EvidencePg.destroy({
            where: { id, companyId },
        });
    }
}

export const evidenceRepositoryPg = new EvidenceRepositoryPg();
