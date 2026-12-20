import { leadService } from '../../services/mongoDB/lead.service';
import leadRepository from '../../repositories/mongoDB/lead.repository';
import { emailService } from '../../services/email.service';
import { uploadBufferToCloudinary, deleteImage } from '../../services/postgreSQL/cloudinay.service';
import { getIO } from '../../sockets/socketServer';

jest.mock('../../repositories/mongoDB/lead.repository', () => ({
    __esModule: true,
    default: {
        findByEmail: jest.fn(),
        findById: jest.fn(),
        saveCorrectionRequest: jest.fn(),
        findByCorrectionToken: jest.fn(),
        applyLeadCorrection: jest.fn(),
        rejectLead: jest.fn(),
        deletedLead: jest.fn(),
    },
}));

jest.mock('../../services/email.service', () => ({
    emailService: {
        sendLeadCorrectionRequest: jest.fn().mockResolvedValue(undefined),
        sendLeadRejectedNotification: jest.fn().mockResolvedValue(undefined),
    },
}));

jest.mock('../../services/postgreSQL/cloudinay.service', () => ({
    uploadBufferToCloudinary: jest.fn().mockResolvedValue({
        secure_url: 'https://res.cloudinary.com/demo/image/upload/doc.pdf',
        public_id: 'gosyt/leads/doc_123',
    }),
    deleteImage: jest.fn().mockResolvedValue({ result: 'ok' }),
}));

const emitMock = jest.fn();
const toMock = jest.fn().mockReturnValue({ emit: emitMock });

jest.mock('../../sockets/socketServer', () => ({
    getIO: jest.fn(() => ({
        to: toMock,
    })),
}));

describe('LeadService — Sub-fase E (Subsanación y rechazo con motivo)', () => {
    const baseLead = {
        _id: '507f1f77bcf86cd799439011',
        company: 'Mantenimiento ACME',
        email: 'juan@acme.com',
        name: 'Juan Pérez',
        phoneNumber: '3001234567',
        codeCountry: '+57',
        status: 'Pendiente',
        isVerified: true,
        isRegistered: false,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('requestLeadCorrection guarda comentario, envía correo y retorna links de correo y WhatsApp', async () => {
        (leadRepository.findByEmail as jest.Mock).mockResolvedValue(baseLead);
        (leadRepository.saveCorrectionRequest as jest.Mock).mockResolvedValue({
            ...baseLead,
            correctionRequired: true,
            correctionComment: 'Adjuntar RUT actualizado',
        });

        const result = await leadService.requestLeadCorrection(
            'juan@acme.com',
            'Adjuntar RUT actualizado',
            'https://app.gosyt.com/'
        );

        expect(result.success).toBe(true);
        expect(leadRepository.saveCorrectionRequest).toHaveBeenCalledWith(
            'juan@acme.com',
            'Adjuntar RUT actualizado',
            expect.any(String),
            expect.any(Date)
        );
        expect(emailService.sendLeadCorrectionRequest).toHaveBeenCalledWith(
            expect.objectContaining({
                destinationEmail: 'juan@acme.com',
                comment: 'Adjuntar RUT actualizado',
                correctionUrl: expect.stringMatching(/^https:\/\/app\.gosyt\.com\/corregir-solicitud\?token=/),
            })
        );
        expect(result.data?.lead).toEqual(
            expect.objectContaining({
                correctionRequired: true,
                correctionUrl: expect.stringContaining('/corregir-solicitud?token='),
                whatsappUrl: expect.stringContaining('https://wa.me/573001234567?text='),
            })
        );
    });

    it('requestLeadCorrection falla si el comentario está vacío', async () => {
        await expect(
            leadService.requestLeadCorrection('juan@acme.com', '   ', 'http://localhost:5173')
        ).rejects.toThrow('Debes ingresar un comentario');
    });

    it('validateCorrectionToken devuelve datos actuales cuando el token es válido', async () => {
        (leadRepository.findByCorrectionToken as jest.Mock).mockResolvedValue({
            ...baseLead,
            correctionComment: 'Corregir nombre de empresa',
        });

        const result = await leadService.validateCorrectionToken('valid-token');

        expect(result.success).toBe(true);
        expect(result.data?.lead).toEqual(
            expect.objectContaining({
                email: 'juan@acme.com',
                correctionComment: 'Corregir nombre de empresa',
            })
        );
    });

    it('validateCorrectionToken rechaza tokens expirados o inexistentes', async () => {
        (leadRepository.findByCorrectionToken as jest.Mock).mockResolvedValue(null);

        await expect(leadService.validateCorrectionToken('expired')).rejects.toThrow(
            'inválido o ha expirado'
        );
    });

    it('submitLeadCorrection actualiza datos sin archivo y emite client:verified', async () => {
        (leadRepository.findByCorrectionToken as jest.Mock).mockResolvedValue(baseLead);
        (leadRepository.applyLeadCorrection as jest.Mock).mockResolvedValue({
            ...baseLead,
            company: 'ACME S.A.S.',
            correctionRequired: false,
        });

        const result = await leadService.submitLeadCorrection({
            token: 'token-123',
            name: 'Juan Pérez',
            company: 'ACME S.A.S.',
            codeCountry: '+57',
            phoneNumber: '3001234567',
        });

        expect(result.success).toBe(true);
        expect(uploadBufferToCloudinary).not.toHaveBeenCalled();
        expect(leadRepository.applyLeadCorrection).toHaveBeenCalledWith(
            baseLead._id,
            expect.objectContaining({ company: 'ACME S.A.S.' })
        );
        expect(getIO).toHaveBeenCalled();
        expect(toMock).toHaveBeenCalledWith('superadmin_global');
        expect(emitMock).toHaveBeenCalledWith(
            'client:verified',
            expect.objectContaining({ company: 'ACME S.A.S.', correctionRequired: false })
        );
    });

    it('submitLeadCorrection sube documento a Cloudinary y limpia el anterior si existía', async () => {
        (leadRepository.findByCorrectionToken as jest.Mock).mockResolvedValue({
            ...baseLead,
            correctionDocumentPublicId: 'gosyt/leads/old_doc',
        });
        (leadRepository.applyLeadCorrection as jest.Mock).mockResolvedValue({
            ...baseLead,
            correctionDocumentUrl: 'https://res.cloudinary.com/demo/image/upload/doc.pdf',
            correctionRequired: false,
        });

        await leadService.submitLeadCorrection({
            token: 'token-123',
            name: 'Juan Pérez',
            company: 'ACME S.A.S.',
            codeCountry: '+57',
            phoneNumber: '3001234567',
            fileBuffer: Buffer.from('pdf-content'),
        });

        expect(uploadBufferToCloudinary).toHaveBeenCalledWith(
            expect.any(Buffer),
            'gosyt/leads',
            'auto'
        );
        expect(deleteImage).toHaveBeenCalledWith('gosyt/leads/old_doc');
    });

    it('rejectLead guarda motivo y envía correo de rechazo al lead', async () => {
        (leadRepository.findByEmail as jest.Mock).mockResolvedValue(baseLead);
        (leadRepository.rejectLead as jest.Mock).mockResolvedValue({
            ...baseLead,
            status: 'Rechazado',
            rejectionReason: 'Datos de empresa inconsistentes',
        });

        const result = await leadService.rejectLead('juan@acme.com', 'Datos de empresa inconsistentes');

        expect(result.success).toBe(true);
        expect(leadRepository.rejectLead).toHaveBeenCalledWith(
            'juan@acme.com',
            'Datos de empresa inconsistentes'
        );
        expect(emailService.sendLeadRejectedNotification).toHaveBeenCalledWith(
            expect.objectContaining({
                destinationEmail: 'juan@acme.com',
                reason: 'Datos de empresa inconsistentes',
            })
        );
    });

    it('deletedLead elimina documento adjunto en Cloudinary si el lead tenía uno', async () => {
        (leadRepository.findById as jest.Mock).mockResolvedValue({
            ...baseLead,
            correctionDocumentPublicId: 'gosyt/leads/doc_to_clean',
        });
        (leadRepository.deletedLead as jest.Mock).mockResolvedValue({ deletedCount: 1 });

        const result = await leadService.deletedLead(baseLead._id);

        expect(result.success).toBe(true);
        expect(deleteImage).toHaveBeenCalledWith('gosyt/leads/doc_to_clean');
        expect(leadRepository.deletedLead).toHaveBeenCalledWith(baseLead._id);
    });
});
