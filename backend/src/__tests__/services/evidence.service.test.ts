import { evidenceServicePg } from '../../services/postgreSQL/evidence.service';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { evidenceRepositoryPg } from '../../repositories/postgreSQL/evidence.repository';
import {
    deleteResourceFromCloudinary,
    uploadBufferToCloudinary,
} from '../../services/postgreSQL/cloudinay.service';
import { UserPg } from '../../models/postgreSQL/User.pg';

jest.mock('../../repositories/postgreSQL/workOrder.repository.pg', () => ({
    workOrderRepository: {
        findById: jest.fn(),
    },
}));

jest.mock('../../repositories/postgreSQL/evidence.repository', () => ({
    evidenceRepositoryPg: {
        createMany: jest.fn(),
        findByOrderAndCompany: jest.fn(),
        findByIdAndCompany: jest.fn(),
        deleteById: jest.fn(),
    },
}));

jest.mock('../../services/postgreSQL/cloudinay.service', () => ({
    uploadBufferToCloudinary: jest.fn(),
    deleteResourceFromCloudinary: jest.fn(),
}));

describe('EvidenceServicePg — MVP-F07 Evidencias, Actas y Avance Temporal', () => {
    const ownerUser = {
        id: 1,
        companyId: 10,
        role: 'owner',
        firstName: 'Stiven',
        firstLastName: 'Gomez',
    } as unknown as UserPg;

    const assignedTech = {
        id: 7,
        companyId: 10,
        role: 'tecnico',
        firstName: 'Carlos',
        firstLastName: 'Ruiz',
    } as unknown as UserPg;

    const unassignedTech = {
        id: 99,
        companyId: 10,
        role: 'tecnico',
        firstName: 'Otro',
        firstLastName: 'Tecnico',
    } as unknown as UserPg;

    const mockOrder = {
        id: 50,
        companyId: 10,
        liderId: 7,
        tecnicos: [{ id: 7 }],
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);
    });

    it('sube fotos y PDFs de acta de vecindad en carpeta aislada por empresa/orden', async () => {
        (uploadBufferToCloudinary as jest.Mock)
            .mockResolvedValueOnce({
                secure_url: 'https://cdn.example.com/foto1.jpg',
                public_id: 'gosyt/company_10/order_50/foto1',
            })
            .mockResolvedValueOnce({
                secure_url: 'https://cdn.example.com/acta.pdf',
                public_id: 'gosyt/company_10/order_50/acta',
            });

        (evidenceRepositoryPg.createMany as jest.Mock).mockImplementation(async (rows) =>
            rows.map((r: Record<string, unknown>, idx: number) => ({
                id: idx + 1,
                ...r,
                createdAt: new Date(),
            }))
        );

        const files = [
            {
                originalname: 'fachada.jpg',
                mimetype: 'image/jpeg',
                size: 1024,
                buffer: Buffer.from('img'),
            },
            {
                originalname: 'acta_vecindad.pdf',
                mimetype: 'application/pdf',
                size: 2048,
                buffer: Buffer.from('pdf'),
            },
        ] as Express.Multer.File[];

        const result = await evidenceServicePg.uploadEvidences({
            orderId: 50,
            user: assignedTech,
            files,
            etapa: 'acta_vecindad',
            comentario: 'Acta firmada antes de iniciar excavación',
            evidenceDate: '2026-12-22',
        });

        expect(result.success).toBe(true);
        expect(uploadBufferToCloudinary).toHaveBeenNthCalledWith(
            1,
            expect.any(Buffer),
            'gosyt/company_10/order_50',
            'image'
        );
        expect(uploadBufferToCloudinary).toHaveBeenNthCalledWith(
            2,
            expect.any(Buffer),
            'gosyt/company_10/order_50',
            'raw'
        );
        expect(result.data?.evidences).toHaveLength(2);
    });

    it('rechaza técnico no asignado (403) y formatos no permitidos (400)', async () => {
        await expect(
            evidenceServicePg.listEvidences({ orderId: 50, user: unassignedTech })
        ).rejects.toThrow('No tienes permiso');

        const badFile = [
            {
                originalname: 'virus.exe',
                mimetype: 'application/x-msdownload',
                size: 100,
                buffer: Buffer.from('x'),
            },
        ] as Express.Multer.File[];

        await expect(
            evidenceServicePg.uploadEvidences({
                orderId: 50,
                user: ownerUser,
                files: badFile,
                etapa: 'antes',
            })
        ).rejects.toThrow('Formato no permitido');
    });

    it('lista evidencias con resumen diario, semanal, mensual y por etapa', async () => {
        (evidenceRepositoryPg.findByOrderAndCompany as jest.Mock).mockResolvedValue([
            {
                id: 1,
                companyId: 10,
                workOrderId: 50,
                uploadedBy: 7,
                url: 'https://cdn.example.com/1.jpg',
                publicId: 'p1',
                tipo: 'foto',
                etapa: 'antes',
                comentario: 'Antes',
                evidenceDate: '2026-12-22',
                fileName: '1.jpg',
                mimeType: 'image/jpeg',
                sizeBytes: 500,
                createdAt: new Date('2026-12-22T10:00:00Z'),
            },
            {
                id: 2,
                companyId: 10,
                workOrderId: 50,
                uploadedBy: 7,
                url: 'https://cdn.example.com/2.jpg',
                publicId: 'p2',
                tipo: 'foto',
                etapa: 'despues',
                comentario: 'Después',
                evidenceDate: '2026-12-22',
                fileName: '2.jpg',
                mimeType: 'image/jpeg',
                sizeBytes: 600,
                createdAt: new Date('2026-12-22T16:00:00Z'),
            },
        ]);

        const result = await evidenceServicePg.listEvidences({
            orderId: 50,
            user: ownerUser,
            period: 'week',
        });

        expect(result.success).toBe(true);
        expect(result.data?.evidenceSummary?.total).toBe(2);
        expect(result.data?.evidenceSummary?.byEtapa.antes).toBe(1);
        expect(result.data?.evidenceSummary?.byEtapa.despues).toBe(1);
        expect(result.data?.evidenceSummary?.byDay[0]).toEqual({
            date: '2026-12-22',
            count: 2,
        });
    });

    it('impide que un técnico borre evidencias de otro usuario (403) pero permite al owner', async () => {
        (evidenceRepositoryPg.findByIdAndCompany as jest.Mock).mockResolvedValue({
            id: 10,
            companyId: 10,
            workOrderId: 50,
            uploadedBy: 1, // subida por el owner
            publicId: 'gosyt/company_10/order_50/foto',
            tipo: 'foto',
        });

        await expect(
            evidenceServicePg.deleteEvidence({
                orderId: 50,
                evidenceId: 10,
                user: assignedTech,
            })
        ).rejects.toThrow('Solo puedes eliminar las evidencias que tú mismo subiste');

        const ok = await evidenceServicePg.deleteEvidence({
            orderId: 50,
            evidenceId: 10,
            user: ownerUser,
        });

        expect(ok.success).toBe(true);
        expect(deleteResourceFromCloudinary).toHaveBeenCalledWith(
            'gosyt/company_10/order_50/foto',
            'image'
        );
        expect(evidenceRepositoryPg.deleteById).toHaveBeenCalledWith(10, 10);
    });
});
